"use client";

import Link from "next/link";
import { linePhoto, mainSku, type ProductView } from "@/lib/commerce";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { LabelPhoto } from "./label-photo";

/** 용량이 유일한 옵션일 때만 가격을 용량과 짝지어 보여 준다. */
export function volumePrices(product: ProductView) {
  const active = product.skus.filter((sku) => sku.active);
  if (
    active.length < 2 ||
    !active.every(
      ({ options }) => options.length === 1 && options[0].name === "용량",
    )
  )
    return "";
  return active
    .map(
      (sku) =>
        `${sku.options[0].value} ${sku.available > 0 ? sku.priceLabel : "품절"}`,
    )
    .join(" · ");
}

/**
 * 상품 카드(목록·홈 공용). 이름과 가격을 사진 왼쪽 위에 얹고, 마우스를 올리면 두 번째 사진(쓰는 모습)으로 바뀐다.
 * 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다. 상세는 detail 모델의 `seed` 가 list 캐시에서 이 항목을 찾아
 * 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({
  product,
  sizes = "(max-width: 768px) 50vw, 25vw",
  eager,
  sharedPrices,
}: {
  product: ProductView;
  sizes?: string;
  eager?: boolean;
  sharedPrices?: boolean;
}) {
  const [front, second] = product.images;
  // 카드에는 대표 크기의 라벨을 보여 준다.
  const { print } = linePhoto(product, mainSku(product)?.options ?? [], null);
  const soldOut = product.skus.every((sku) => sku.available < 1);
  const prices = volumePrices(product);
  const { table } = product.detail;
  const notes =
    table.title === "향"
      ? table.rows
          .slice(0, 2)
          .map((row) => row[1])
          .filter(Boolean)
          .join(" · ")
      : "";
  return (
    <Link
      href={`/products/${product.id}`}
      className="pf-card"
      data-compare={Boolean(prices || notes) || undefined}
    >
      <span className="pf-card-text">
        <b>{product.name}</b>
        {notes && <span>{notes}</span>}
        <span
          className={sharedPrices && !soldOut ? "pf-shared-price" : undefined}
        >
          {soldOut ? "품절" : prices || product.priceLabel}
        </span>
      </span>
      <span className="pf-card-photo">
        {front && (
          <LabelPhoto
            image={front}
            print={print}
            alt=""
            sizes={sizes}
            eager={eager}
          />
        )}
        {second && (
          <img
            className="pf-card-second"
            src={second.thumb ?? second.url}
            width={second.width}
            height={second.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        )}
      </span>
    </Link>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden className="pf-card">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
    </div>
  );
}
