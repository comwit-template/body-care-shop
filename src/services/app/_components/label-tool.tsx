"use client";
import Link from "next/link";
import { useState } from "react";
import {
  formatMoney,
  labelLength,
  labelProblem,
  labelView,
  linePhoto,
  mainSku,
  type ProductView,
  type SkuView,
} from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { storefrontText as text } from "@/lib/ui-text";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";
import { Choice, Choices } from "./choices";
import { LabelPhoto } from "./label-photo";

/** 향과 크기를 고르고 짧은 글을 쓰면 라벨 사진에 그대로 찍힌다. 포장을 고르면 담긴 모습으로 바뀐다. */
export function LabelTool({
  products,
  first,
  initialOption = "",
  selected,
  onSelect,
  page,
}: {
  products: ProductView[];
  /** 처음 보여 줄 상품. */
  first?: string;
  initialOption?: string;
  selected?: SkuView;
  onSelect?(item: SkuView): void;
  /** 이 화면의 주인공이면 제목을 h1 로 쓴다. */
  page?: boolean;
}) {
  const usable = products.filter(({ detail }) => detail.label?.views.length);
  const { words, actions } = useCatalog((s) => ({
    words: s.labelText,
    actions: s.actions,
  }));
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const [productId, setProductId] = useState(first);
  const [option, setOption] = useState(initialOption);
  const [wrap, setWrap] = useState("");
  const [added, setAdded] = useState(false);

  const product = usable.find(({ id }) => id === productId) ?? usable[0];
  const label = product?.detail.label;
  if (!product || !label) return null;
  const skus = product.skus.filter((sku) => sku.active);
  const sku =
    skus.find(
      (item) =>
        item.optionLabel === (selected?.optionLabel ?? option) &&
        item.available > 0,
    ) ?? mainSku(product);
  if (!sku) return null;
  const packaging = label.wraps.find(({ name }) => name === wrap);
  const chosenWrap = packaging?.name ?? "";
  const personal = { text: words, wrap: chosenWrap };
  const problem = labelProblem(words, label.max);
  const values = sku.options.map(({ value }) => value);
  // 글도 포장도 없을 때도 새기기 사진을 보여 준다.
  const { image, print } = linePhoto(product, sku.options, personal);
  const price = sku.price + (packaging?.price ?? 0);
  const change = (run: () => void) => () => {
    run();
    setAdded(false);
  };
  const Title = page ? "h1" : "h2";

  return (
    <section className="pf-label" aria-label={text.label}>
      <div className="pf-label-photo">
        {image && (
          <LabelPhoto
            key={image.url}
            image={image}
            print={print}
            alt={`${product.name} ${sku.optionLabel}`}
            hint={text.labelPlaceholder}
            sizes="(max-width: 768px) 100vw, 50vw"
            eager={page}
          />
        )}
      </div>
      <div className="pf-label-panel">
        <Title>{text.labelLead}</Title>
        <div className="pf-label-field">
          <label htmlFor="pf-label-text">{text.labelText}</label>
          <Input
            id="pf-label-text"
            value={words}
            placeholder={text.labelPlaceholder}
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={problem ? true : undefined}
            aria-describedby="pf-label-count"
            onChange={(event) => {
              actions.setLabelText(event.target.value);
              setAdded(false);
            }}
          />
          <span id="pf-label-count" data-over={problem ? true : undefined}>
            {labelLength(words)} / {label.max}
          </span>
        </div>
        {problem && (
          <p role="alert" className="pf-label-problem">
            {problem}
          </p>
        )}
        {usable.length > 1 && (
          <Choices title={text.labelScent}>
            {usable.map(({ id, name }) => (
              <Choice
                key={id}
                pressed={id === product.id}
                onClick={change(() => setProductId(id))}
              >
                {name.replace(/ 핸드크림$/, "")}
              </Choice>
            ))}
          </Choices>
        )}
        {skus.length > 1 && (
          <Choices title={sku.options[0]?.name ?? "용량"}>
            {skus.map((item) => (
              <Choice
                key={item.id}
                pressed={item.id === sku.id}
                disabled={item.available < 1}
                onClick={change(() => {
                  setOption(item.optionLabel);
                  onSelect?.(item);
                })}
              >
                {item.options.map(({ value }) => value).join(" / ")}
                <small>{item.available < 1 ? "품절" : item.priceLabel}</small>
              </Choice>
            ))}
          </Choices>
        )}
        {label.wraps.length > 0 && (
          <Choices title={text.labelWrap} photos>
            {[{ name: "", price: 0 }, ...label.wraps].map((item) => {
              const view = labelView(product.detail, values, item.name);
              return (
                <Choice
                  key={item.name}
                  pressed={item.name === chosenWrap}
                  onClick={change(() => setWrap(item.name))}
                >
                  {view && (
                    <img
                      src={view.image.thumb ?? view.image.url}
                      width={view.image.width}
                      height={view.image.height}
                      alt=""
                      loading="lazy"
                    />
                  )}
                  {item.name || text.noWrap}
                  {item.price > 0 && <small>+{formatMoney(item.price)}</small>}
                </Choice>
              );
            })}
          </Choices>
        )}
        <div className="pf-label-buy">
          {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
          <strong>{formatMoney(price)}</strong>
          {me ? (
            <Button
              disabled={cart.busy || Boolean(problem) || sku.available < 1}
              onClick={() =>
                void cart.actions
                  .add(sku.id, 1, personal)
                  .then((done) => setAdded(done))
              }
            >
              장바구니에 담기
            </Button>
          ) : (
            <Button asChild>
              <Link href="/login">로그인하고 담기</Link>
            </Button>
          )}
          <p role="status" className="pf-label-added">
            {added && (
              <>
                담았습니다. <Link href="/cart">장바구니 보기</Link>
              </>
            )}
          </p>
        </div>
        <p className="pf-label-note">{text.labelReturn}</p>
      </div>
    </section>
  );
}
