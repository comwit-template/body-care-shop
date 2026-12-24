"use client";

import Link from "next/link";
import { linePhoto, mainSku, type ProductView } from "@/lib/commerce";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { LabelPhoto } from "./label-photo";

/**
 * 상품 카드(목록·홈 공용). 이름과 가격을 사진 왼쪽 위에 얹고, 마우스를 올리면 두 번째 사진(쓰는 모습)으로 바뀐다.
 * 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다. 상세는 detail 모델의 `seed` 가 list 캐시에서 이 항목을 찾아
 * 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({
  product,
  sizes = "(max-width: 768px) 50vw, 25vw",
  eager,
}: {
  product: ProductView;
  sizes?: string;
  eager?: boolean;
}) {
  const [front, second] = product.images;
  // 카드에는 대표 크기의 라벨을 보여 준다.
  const { print } = linePhoto(product, mainSku(product)?.options ?? [], null);
  const soldOut = product.skus.every((sku) => sku.available < 1);
  return (
    <Link href={`/products/${product.id}`} className="pf-card">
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
      <span className="pf-card-text">
        <b>{product.name}</b>
        <span>{soldOut ? "품절" : product.priceLabel}</span>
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
