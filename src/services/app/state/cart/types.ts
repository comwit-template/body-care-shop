import type { Query } from "@comwit/state";
import type { CartView, Personal } from "@/lib/commerce";
export type * from "@/lib/commerce";
export type CartState = {
  cart: Query<CartView | null, string>;
  isSaving: boolean;
  error: string | null;
};
export type CartActions = {
  add(
    skuId: string,
    quantity: number,
    personal?: Personal | null,
  ): Promise<boolean>;
  setQuantity(
    skuId: string,
    quantity: number,
    personal?: Personal | null,
  ): Promise<void>;
  refresh(): Promise<void>;
};
