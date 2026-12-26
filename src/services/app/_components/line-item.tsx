import type { LabelPrint, Personal } from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";
import { LabelPhoto } from "./label-photo";

/** 장바구니, 주문서, 주문 내역에 놓는 작은 상품 사진. 새긴 글이 그대로 보인다. */
export function LinePhoto({
  line: { image, print, name },
}: {
  line: { image: ImageAsset | null; print: LabelPrint | null; name: string };
}) {
  return image && <LabelPhoto image={image} print={print} alt={name} small />;
}

/** 옵션과 새긴 글, 포장. */
export function LineChoices({
  line: { optionLabel, personal },
}: {
  line: { optionLabel: string; personal: Personal | null };
}) {
  return (
    <>
      {optionLabel && <p>{optionLabel}</p>}
      {personal?.text && (
        <p>
          라벨 문구 <b className="pf-engraved">{personal.text}</b>
        </p>
      )}
      {personal?.wrap && <p>{personal.wrap}</p>}
    </>
  );
}
