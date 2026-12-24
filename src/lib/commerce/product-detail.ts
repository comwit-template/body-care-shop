import { z } from "zod";
import { imageSchema } from "./image";

const cell = z.string().trim().max(40);
const percent = z.number().min(0).max(100);
/** 사진 너비와 높이를 100으로 볼 때 라벨이 놓인 자리. */
export const markSchema = z.object({
  left: percent,
  top: percent,
  width: z.number().min(2).max(100),
  height: z.number().min(2).max(100),
  /** 기울어진 각도. */
  turn: z.number().min(-180).max(180).default(0),
  /** 병처럼 둥글게 감긴 정도. 0이면 평평하다. */
  bend: z.number().min(0).max(80).default(0),
});

/**
 * 상품 상세페이지의 본문. 상품마다 `products.detail` 에 JSON 으로 저장하고 관리자에서 고친다.
 * 모든 칸은 비워 둘 수 있고, 비운 칸은 화면에 나오지 않는다.
 */
export const productDetailSchema = z.object({
  /** 큰 사진과 짧은 글. 위에서부터 이어진다. */
  scenes: z
    .array(
      z.object({
        image: imageSchema,
        title: z.string().trim().max(60).default(""),
        text: z.string().trim().max(300).default(""),
      }),
    )
    .max(12)
    .default([]),
  /** 옵션 값(예: 검정)에 붙이는 색과 사진. `value` 는 SKU 옵션 값과 같고 `image` 는 이 상품 사진 중 하나의 주소다. */
  swatches: z
    .array(
      z.object({
        value: z.string().trim().min(1).max(60),
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
        image: z.string().optional(),
      }),
    )
    .max(20)
    .default([]),
  /** 소재, 원산지, 보관처럼 이름과 값으로 적는 정보. */
  facts: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(30),
        value: z.string().trim().min(1).max(200),
      }),
    )
    .max(20)
    .default([]),
  /** 크기나 성분처럼 여러 줄로 비교하는 표. */
  table: z
    .object({
      title: z.string().trim().max(40).default(""),
      columns: z.array(cell).max(8).default([]),
      rows: z.array(z.array(cell).max(8)).max(20).default([]),
    })
    .default({ title: "", columns: [], rows: [] }),
  /** 첫 사진의 라벨 자리와 거기에 찍는 글. 비우면 사진만 나온다. */
  print: z
    .object({
      mark: markSchema,
      title: z.string().trim().max(30).default(""),
      line: z.string().trim().max(30).default(""),
    })
    .nullable()
    .default(null),
  /** 라벨 새기기. 비우면 이 상품에는 글을 새길 수 없다. */
  label: z
    .object({
      /** 새길 수 있는 글자 수. */
      max: z.number().int().min(1).max(24),
      /** 고를 수 있는 포장과 더할 가격. */
      wraps: z
        .array(
          z.object({
            name: z.string().trim().min(1).max(20),
            price: z.number().int().min(0).max(1_000_000),
          }),
        )
        .max(6)
        .default([]),
      /** 라벨이 보이는 사진. `option` 은 SKU 옵션 값(예: 75ml), `wrap` 은 포장 이름이고 비우면 포장하지 않은 사진이다. */
      views: z
        .array(
          z.object({
            option: z.string().trim().max(60).default(""),
            wrap: z.string().trim().max(20).default(""),
            image: imageSchema,
            mark: markSchema,
          }),
        )
        .max(24)
        .default([]),
    })
    .nullable()
    .default(null),
  /** 맨 아래에 작게 나오는 안내. */
  notice: z.string().trim().max(300).default(""),
});
export type Mark = z.infer<typeof markSchema>;
export type ProductDetail = z.infer<typeof productDetailSchema>;
export const emptyProductDetail = (): ProductDetail =>
  productDetailSchema.parse({});
