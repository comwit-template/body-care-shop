import type { StorefrontAPI } from "@/services/app/api/storefront";
import { linkedProduct, printsOf } from "@/lib/storefront";
import type { MockData } from "../data";
import { mockApi } from "../runtime";

const active = (db: MockData, ids: string[]) =>
  ids.flatMap((id) =>
    db.products.filter(
      (product) => product.id === id && product.status === "active",
    ),
  );

export const storefront = {
  find: mockApi<StorefrontAPI["find"]>((db) => ({
    name: db.settings.name,
    banners: db.storefront.banners
      .filter((banner) => banner.enabled)
      .map((banner) => ({
        ...banner,
        product: active(db, [linkedProduct(banner.href) ?? ""])[0],
      })),
    closeups: db.storefront.closeups,
    looks: db.storefront.looks.map(({ productIds, labels, ...look }) => {
      const products = active(db, productIds);
      return { ...look, products, prints: printsOf(labels, products) };
    }),
    categories: db.categories,
    collections: db.storefront.collections
      .map(({ productIds, ...section }) => ({
        ...section,
        products: active(db, productIds),
      }))
      .filter((section) => section.products.length > 0),
  })),
} satisfies StorefrontAPI;
