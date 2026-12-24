"use client";
import type { CartView } from "@/lib/commerce";
import { Checkbox } from "@/lib/components/ui/checkbox";
import { storefrontText as text } from "@/lib/ui-text";

/** 글을 새긴 상품이 있으면 취소와 반품 기준을 주문 전에 확인받는다. */
export function LabelAgreement({ items }: Pick<CartView, "items">) {
  if (!items.some(({ personal }) => personal?.text)) return null;
  return (
    <div className="pf-agree">
      <p>{text.labelReturn}</p>
      <label>
        <Checkbox name="labelAgreement" required />
        {text.labelAgree}
      </label>
    </div>
  );
}
