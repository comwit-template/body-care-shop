import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import {
  imageSchema,
  markSchema,
  entityId,
  type LabelPrint,
  type Mark,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
export const storefrontSchema = z.object({
  banners: z
    .array(
      z.object({
        image: imageSchema,
        /** 휴대폰에서 보일 세로 사진. 비우면 `image` 를 잘라 쓴다. */
        mobileImage: imageSchema.optional(),
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 사진 위에 얹는 문구. 제목을 비우면 사진만 나온다(글자가 들어간 사진). */
        title: z.string().trim().max(60).optional(),
        text: z.string().trim().max(120).optional(),
        /** 사진 배경색. 문구 자리의 바탕을 여기에 맞춘다. */
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
        /** 사진 속 빈 라벨에 찍는 글과 자리. 연결한 상품의 라벨 글과 함께 나온다. */
        engraved: z
          .object({
            text: z.string().trim().max(24),
            mark: markSchema,
            mobileMark: markSchema.optional(),
          })
          .optional(),
      }),
    )
    .max(12)
    .default([]),
  /** 가까이 찍은 제형 사진. 누르면 그 상품으로 간다. */
  closeups: z
    .array(
      z.object({
        image: imageSchema,
        title: z.string().trim().min(1).max(40),
        href: storefrontHref,
      }),
    )
    .max(12)
    .default([]),
  /** 욕실에 놓인 사진과 그 사진 속 상품. */
  looks: z
    .array(
      z.object({
        image: imageSchema,
        title: z.string().trim().min(1).max(40),
        productIds: z.array(entityId).max(8),
        /** 사진 속 빈 라벨의 자리. 그 상품의 라벨 글이 찍힌다. */
        labels: z
          .array(z.object({ productId: entityId, mark: markSchema }))
          .max(8)
          .default([]),
      }),
    )
    .max(24)
    .default([]),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        /** 상품과 함께 놓는 큰 사진. 비우면 상품만 나온다. */
        image: imageSchema.optional(),
      }),
    )
    .max(24)
    .default([]),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
export type StorefrontView = {
  name: string;
  /** 상품 주소로 이어지는 배너는 그 상품을 함께 준다. 이름과 가격이 관리자에서 고친 값을 따라간다. */
  banners: (StorefrontInput["banners"][number] & { product?: ProductView })[];
  closeups: StorefrontInput["closeups"];
  looks: {
    image: ImageAsset;
    title: string;
    products: ProductView[];
    prints: LabelPrint[];
  }[];
  collections: {
    title: string;
    image?: ImageAsset;
    products: ProductView[];
  }[];
  categories: CategoryView[];
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  closeups: [],
  looks: [],
  collections: [],
});
/** 사진 속 라벨 자리와 상품을 이어 찍을 글을 만든다. 내린 상품은 비워 둔다. */
export const printsOf = (
  labels: { productId: string; mark: Mark }[],
  products: ProductView[],
): LabelPrint[] =>
  labels.flatMap(({ productId, mark }) => {
    const print = products.find(({ id }) => id === productId)?.detail.print;
    return print
      ? [{ mark, title: print.title, line: print.line, text: "" }]
      : [];
  });
/** `/products/아이디` 나 `/label?product=아이디` 로 이어지는 주소에서 상품 아이디를 꺼낸다. */
export const linkedProduct = (href: string) =>
  /^\/(?:products\/|label\?product=)([^/?#&]+)$/.exec(href)?.[1];
