"use client";
import Link from "next/link";
import type { StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";
import { LabelPhoto } from "@/services/app/_components/label-photo";

/** 욕실에 놓인 모습과 사진 속 상품. 사진은 원래 비율대로 같은 높이에 맞춰 놓는다. */
export function LookRow({ looks }: { looks: StorefrontView["looks"] }) {
  if (!looks.length) return null;
  return (
    <section className="pf-section">
      <h2>{text.looks}</h2>
      <ul className="pf-looks">
        {looks.map(({ image, title, products, prints }, index) => (
          <li
            key={image.url + index}
            style={{ flexGrow: image.width / image.height }}
          >
            <figure>
              <LabelPhoto image={image} print={prints} alt={title} />
              <figcaption>
                {products.map((product) => (
                  <Link key={product.id} href={`/products/${product.id}`}>
                    {product.name}
                  </Link>
                ))}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
