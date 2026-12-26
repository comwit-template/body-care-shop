"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { mainSku, type ProductView, type SkuView } from "@/lib/commerce";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { Choice, Choices } from "@/services/app/_components/choices";
import { QuantityStepper } from "@/services/app/_components/quantity-stepper";
import { storefrontText as text } from "@/lib/ui-text";

const swatchColor = (product: ProductView, sku: SkuView) =>
  product.detail.swatches.find(
    ({ value, color }) =>
      color && sku.options.some((option) => option.value === value),
  )?.color;
const buyable = (sku: SkuView) => sku.active && sku.available > 0;

export function Purchase({
  product,
  mobile,
  selected,
  onSelect,
}: {
  product: ProductView;
  mobile: boolean;
  selected?: SkuView;
  onSelect(sku: SkuView): void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // 첫 사진과 같은 옵션을 골라 둔 채로 시작한다.
  const skuId = selected?.id ?? mainSku(product)?.id;
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const sku = product.skus.find((item) => item.id === skuId);
  const canBuy = product.skus.some(buyable);
  const most = sku ? Math.min(99, sku.available) : 1;
  const blocked =
    !sku || !buyable(sku) || cart.busy || quantity < 1 || quantity > most;
  const samePrice = new Set(product.skus.map((item) => item.price)).size === 1;

  async function submit(buy: boolean) {
    if (!sku || blocked) return;
    if (await cart.actions.add(sku.id, quantity)) {
      setAdded(true);
      setOpen(false);
      if (buy) router.push("/cart");
    }
  }
  const options = (
    <div className="shop-options">
      {product.skus.length > 1 && (
        <Choices title={product.skus[0]?.options[0]?.name ?? "옵션"}>
          {product.skus.map((item) => (
            <Choice
              key={item.id}
              pressed={skuId === item.id}
              disabled={!buyable(item) || cart.busy}
              onClick={() => {
                setQuantity(1);
                setAdded(false);
                onSelect(item);
              }}
            >
              {swatchColor(product, item) && (
                <i
                  aria-hidden="true"
                  style={{ background: swatchColor(product, item) }}
                />
              )}
              {item.options.map(({ value }) => value).join(" / ")}
              {!buyable(item) ? (
                <small>품절</small>
              ) : (
                !samePrice && <small>{item.priceLabel}</small>
              )}
            </Choice>
          ))}
        </Choices>
      )}
      {canBuy && (
        <div className="pf-quantity">
          수량
          <QuantityStepper
            label={product.name}
            value={quantity}
            max={most}
            disabled={!sku || cart.busy}
            onChange={setQuantity}
          />
        </div>
      )}
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      {!me ? (
        <Button asChild>
          <Link href="/login">로그인하고 담기</Link>
        </Button>
      ) : canBuy ? (
        <div className="shop-purchase-actions">
          <Button
            variant="outline"
            disabled={blocked}
            onClick={() => void submit(false)}
          >
            담기
          </Button>
          <Button disabled={blocked} onClick={() => void submit(true)}>
            담고 장바구니 보기
          </Button>
        </div>
      ) : (
        <Button className="pf-wide" disabled>
          품절
        </Button>
      )}
      {added && !mobile && <Added />}
      {product.detail.label && (
        <Link
          href={`/label?${new URLSearchParams({ product: product.id, option: sku?.optionLabel ?? "" })}`}
          className="pf-link"
        >
          {text.labelLead}
        </Link>
      )}
    </div>
  );
  return mobile ? (
    <>
      <div className="shop-buy-bar">
        {added ? <Added /> : <span>{product.priceLabel}</span>}
        <Button disabled={!canBuy} onClick={() => setOpen(true)}>
          {!canBuy
            ? "품절"
            : product.skus.length > 1
              ? "옵션 선택"
              : "수량 선택"}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="min-h-0 overflow-y-auto px-5 pb-6">{options}</div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  ) : (
    options
  );
}

function Added() {
  return (
    <p role="status" className="pf-added">
      담았습니다. <Link href="/cart">장바구니 보기</Link>
    </p>
  );
}
