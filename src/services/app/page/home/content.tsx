"use client";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { storefrontText as text } from "@/lib/ui-text";
import {
  ProductCard,
  volumePrices,
} from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { BannerStage } from "./banner-stage";
import { Closeups } from "./closeups";
import { LookRow } from "./look-row";

export function HomeContent({ label }: { label?: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  // 첫 진열은 배너 아래에 걸치고, 나머지는 분류와 함께 이어진다.
  const [first, ...rest] = home.collections;
  const prices = first?.products.map(volumePrices) ?? [];
  const sharedPrices =
    prices[0] && prices.every((price) => price === prices[0]) ? prices[0] : "";
  return (
    <main className="shop-home">
      {home.banners.length > 0 && <BannerStage banners={home.banners} />}
      {first && (
        <section
          className="pf-first"
          data-under={home.banners.length > 0 || undefined}
          aria-label={first.title}
        >
          {sharedPrices && <p className="pf-price-guide">{sharedPrices}</p>}
          <ul className="pf-shelf" data-count={first.products.length}>
            {first.products.map((product) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  sharedPrices={Boolean(sharedPrices)}
                  eager
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      {label}
      {home.categories.length > 0 && (
        <nav aria-label="상품 카테고리" className="shop-categories">
          <Link href="/products">{text.allProducts}</Link>
          {home.categories.map((category) => (
            <Link key={category.id} href={`/products?category=${category.id}`}>
              {category.name}
            </Link>
          ))}
        </nav>
      )}
      {rest.map((collection, index) => (
        <section key={collection.title + index} className="pf-section">
          <h2>{collection.title}</h2>
          {collection.image && (
            <img
              className="pf-section-photo"
              src={collection.image.url}
              width={collection.image.width}
              height={collection.image.height}
              alt=""
              loading="lazy"
            />
          )}
          <ul
            className="pf-shelf"
            style={
              {
                "--columns": Math.min(6, collection.products.length),
              } as CSSProperties
            }
          >
            {collection.products.map((product) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  sizes="(max-width: 768px) 50vw, 17vw"
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Closeups closeups={home.closeups} />
      <LookRow looks={home.looks} />
      <ShopFooter />
    </main>
  );
}
