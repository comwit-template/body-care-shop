"use client";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { storefrontText as text } from "@/lib/ui-text";
import { ProductCard } from "@/services/app/_components/product-card";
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
  return (
    <main className="shop-home">
      {home.banners.length > 0 && <BannerStage banners={home.banners} />}
      {first && (
        <section
          className="pf-first"
          data-under={home.banners.length > 0 || undefined}
          aria-label={first.title}
        >
          <ul className="pf-shelf" data-count={first.products.length}>
            {first.products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} eager />
              </li>
            ))}
          </ul>
        </section>
      )}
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
      {label}
      <Closeups closeups={home.closeups} />
      <LookRow looks={home.looks} />
      <ShopFooter />
    </main>
  );
}
