import type { ImageAsset } from "@/lib/image";
import type { SkuOption } from "./index";
import type { Mark, ProductDetail } from "./product-detail";
import type { ProductView } from "./types";

/** 손님이 고른 라벨 글과 포장. 둘 다 비면 `null` 로 둔다. */
export type Personal = { text: string; wrap: string };
/** 사진 위 라벨 자리와 거기에 찍을 글. */
export type LabelPrint = {
  mark: Mark;
  title: string;
  line: string;
  text: string;
};

type Labelled = { images: ImageAsset[]; detail: ProductDetail };

/** 라벨 글을 저장할 모양으로 다듬는다. 줄바꿈과 겹친 빈칸은 한 칸으로 줄인다. */
export const cleanLabelText = (text: string) =>
  text.normalize("NFC").replaceAll(/\s+/g, " ").trim();
/** 한글은 한 자, 모음이 떨어져 들어온 글자도 한 자로 센다. */
export const labelLength = (text: string) => [...cleanLabelText(text)].length;

const PRINTABLE = /^[\p{Script=Hangul}\p{Script=Latin}\p{N} .,'’&!?+()~·-]*$/u;
/** 새길 수 없는 까닭. 새길 수 있으면 빈 글이다. */
export function labelProblem(text: string, max: number) {
  if (!PRINTABLE.test(cleanLabelText(text)))
    return "한글, 영문, 숫자와 간단한 문장 부호만 새길 수 있어요.";
  if (labelLength(text) > max) return `${max}자까지 새길 수 있어요.`;
  return "";
}

const packed = ({ text, wrap }: Personal) => JSON.stringify({ text, wrap });
/** 같은 상품이라도 글이나 포장이 다르면 다른 줄이다. DB 에도 이 글로 저장한다. */
export const personalKey = (personal: Personal | null | undefined) =>
  personal && (personal.text || personal.wrap) ? packed(personal) : "";
export function readPersonal(key: string): Personal | null {
  return key ? (JSON.parse(key) as Personal) : null;
}
export const lineKey = (skuId: string, personal?: Personal | null) =>
  skuId + personalKey(personal);

/** 이 상품에서 고를 수 있는 글과 포장인지 보고, 저장할 값과 더할 가격을 준다. */
export function checkPersonal(
  detail: ProductDetail,
  personal: Personal | null | undefined,
): { personal: Personal | null; extra: number } {
  if (!personalKey(personal) || !personal) return { personal: null, extra: 0 };
  const { label } = detail;
  if (!label) throw new Error("라벨을 새길 수 없는 상품이에요.");
  const text = cleanLabelText(personal.text);
  const problem = labelProblem(text, label.max);
  if (problem) throw new Error(problem);
  const wrap = label.wraps.find(({ name }) => name === personal.wrap);
  if (personal.wrap && !wrap) throw new Error("고른 포장을 확인해 주세요.");
  const next = { text, wrap: wrap?.name ?? "" };
  return {
    personal: personalKey(next) ? next : null,
    extra: wrap?.price ?? 0,
  };
}

const VOLUME = /^\d+\s?(ml|g|l|kg)$/i;
/** 고른 크기와 포장에 맞는 사진. 딱 맞는 사진이 없으면 가장 가까운 것을 쓴다. */
export function labelView(
  detail: ProductDetail,
  values: string[],
  wrap: string,
) {
  const views = detail.label?.views ?? [];
  const sized = views.filter(
    ({ option }) => !option || values.includes(option),
  );
  const near = sized.length ? sized : views;
  return near.find((view) => view.wrap === wrap) ?? near[0];
}

/** 처음 골라 둘 옵션. 새기기 첫 사진의 크기를 먼저 보고, 없으면 살 수 있는 것 가운데 첫 번째다. */
export function mainSku({
  skus,
  detail,
}: Pick<ProductView, "skus" | "detail">) {
  const size = detail.label?.views[0]?.option;
  const open = skus.filter((sku) => sku.active && sku.available > 0);
  return (
    open.find(({ options }) => options.some(({ value }) => value === size)) ??
    open[0] ??
    skus[0]
  );
}

/** 장바구니와 주문서에 놓을 사진 한 장과 라벨 글. */
export function linePhoto(
  { images, detail }: Labelled,
  options: SkuOption[],
  personal: Personal | null,
): { image: ImageAsset | null; print: LabelPrint | null } {
  const values = options.map(({ value }) => value);
  const { print } = detail;
  const printed = (mark: Mark, text = ""): LabelPrint | null =>
    print && {
      mark,
      title: print.title,
      line: [print.line, values.find((value) => VOLUME.test(value))]
        .filter(Boolean)
        .join(" "),
      text,
    };
  const view = personal && labelView(detail, values, personal.wrap);
  if (view)
    return { image: view.image, print: printed(view.mark, personal?.text) };
  const swatch = detail.swatches.find(
    ({ value, image }) => image && values.includes(value),
  )?.image;
  const image = images.find(({ url }) => url === swatch) ?? images[0] ?? null;
  return {
    image,
    print: print && image === images[0] ? printed(print.mark) : null,
  };
}
