import {
  checkPersonal,
  formatMoney,
  lineKey,
  linePhoto,
  personalKey,
  type CartView,
  type OrderView,
  type Personal,
} from "@/lib/commerce";
import type { CartAPI } from "@/services/app/api/cart";
import type { CustomerOrdersAPI } from "@/services/app/api/orders";
import type { UserAPI } from "@/services/app/api/user";
import { read, write } from "./browser";
import { sampleData } from "./catalog";

const SHIPPING_FEE = 3000;
const FREE_SHIPPING_FROM = 50000;
const CART = "sample-shop:cart";
const ORDERS = "sample-shop:orders";

/** 로그인 없이 쓰는 견본 손님. 장바구니와 주문 화면이 로그인한 손님과 같은 길로 열린다. */
export const sampleUser: UserAPI = {
  getMe: async () => ({
    id: "sample-shopper",
    name: "견본 손님",
    email: "sample@example.com",
    emailVerified: true,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  }),
};

type Line = { skuId: string; quantity: number; personal: Personal | null };
const savedLines = () => {
  const lines = read<Line[]>(CART, []);
  return Array.isArray(lines) ? lines : [];
};
const findSku = (skuId: string) => {
  for (const product of sampleData.products)
    for (const sku of product.skus)
      if (sku.id === skuId) return { product, sku };
};

export const sampleCart: CartAPI = {
  async find(): Promise<CartView> {
    const lines = savedLines();
    const items: CartView["items"] = lines.flatMap(
      ({ skuId, quantity, personal }) => {
        const found = findSku(skuId);
        if (!found) return [];
        const { product, sku } = found;
        let extra = 0;
        try {
          extra = checkPersonal(product.detail, personal).extra;
        } catch {
          return [];
        }
        const wanted = lines
          .filter((line) => line.skuId === skuId)
          .reduce((sum, line) => sum + line.quantity, 0);
        return [
          {
            key: lineKey(skuId, personal),
            skuId,
            productId: product.id,
            ...linePhoto(product, sku.options, personal),
            personal,
            name: product.name,
            optionLabel: sku.optionLabel,
            quantity,
            available: sku.available,
            unitPrice: sku.price + extra,
            priceLabel: formatMoney(sku.price + extra),
            purchasable: sku.available >= wanted,
          },
        ];
      },
    );
    const subtotal = items.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
    const shippingFee =
      items.length && subtotal < FREE_SHIPPING_FROM ? SHIPPING_FEE : 0;
    const total = subtotal + shippingFee;
    return {
      items,
      subtotal,
      shippingFee,
      total,
      totalLabel: formatMoney(total),
    };
  },
  async setQuantity(skuId, quantity, wanted = null) {
    const found = findSku(skuId);
    if (!found || !Number.isInteger(quantity) || quantity < 0)
      throw new Error("수량을 확인해 주세요.");
    const { product, sku } = found;
    const { personal } = checkPersonal(product.detail, wanted);
    const lines = savedLines();
    const same = (line: Line) =>
      line.skuId === skuId &&
      personalKey(line.personal) === personalKey(personal);
    const others = lines
      .filter((line) => line.skuId === skuId && !same(line))
      .reduce((sum, line) => sum + line.quantity, 0);
    if (quantity + others > sku.available)
      throw new Error(`한 번에 ${sku.available}개까지 담을 수 있어요.`);
    const next = { skuId, quantity, personal };
    write(
      CART,
      (lines.some(same)
        ? lines.map((line) => (same(line) ? next : line))
        : [...lines, next]
      ).filter((line) => line.quantity > 0),
    );
  },
};

const savedOrders = () => read<OrderView[]>(ORDERS, []);

/** 결제와 배송이 없는 주문. 최근 10건만 이 브라우저에 남긴다. */
export const sampleOrders: CustomerOrdersAPI & {
  place(): Promise<string>;
} = {
  async findAll(_filter, { page, limit }) {
    const orders = savedOrders();
    return {
      items: orders.slice((page - 1) * limit, page * limit),
      page,
      limit,
      total: orders.length,
      totalPages: Math.ceil(orders.length / limit),
    };
  },
  async find(id) {
    const order = savedOrders().find((entry) => entry.id === id);
    if (!order) throw new Error("이 브라우저에서 해당 주문을 찾을 수 없습니다.");
    return order;
  },
  async cancel(id) {
    write(
      ORDERS,
      savedOrders().filter((order) => order.id !== id),
    );
  },
  async place() {
    const cart = await sampleCart.find();
    if (!cart.items.length || cart.items.some((line) => !line.purchasable))
      throw new Error("장바구니를 확인해 주세요.");
    const now = new Date();
    const id = `sample-${now.getTime()}`;
    const order: OrderView = {
      id,
      number: `견본-${String(now.getTime()).slice(-6)}`,
      customerEmail: "",
      status: "sample",
      statusLabel: "견본 주문",
      paymentStatus: "sample",
      paymentLabel: "결제 없음",
      fulfillmentStatus: "sample",
      fulfillmentLabel: "배송 없음",
      total: cart.total,
      totalLabel: cart.totalLabel,
      createdLabel: now.toLocaleDateString("ko-KR", {
        month: "long",
        day: "numeric",
      }),
      expiresLabel: "",
      subtotalLabel: formatMoney(cart.subtotal),
      shippingFee: cart.shippingFee,
      shippingLabel: cart.shippingFee ? formatMoney(cart.shippingFee) : "무료",
      address: {
        name: "",
        phone: "",
        postalCode: "",
        address: "체험 주문은 배송지를 저장하지 않습니다.",
        detail: "",
        memo: "",
      },
      items: cart.items.map((line) => ({
        id: line.key,
        skuId: line.skuId,
        name: line.name,
        skuCode: line.skuId,
        optionLabel: line.optionLabel,
        unitPrice: line.unitPrice,
        priceLabel: line.priceLabel,
        quantity: line.quantity,
        refundedQuantity: 0,
        refundableQuantity: 0,
        image: line.image,
        print: line.print,
        personal: line.personal,
      })),
      payment: null,
      refunds: [],
      shipment: null,
      history: [],
    };
    write(ORDERS, [order, ...savedOrders()].slice(0, 10));
    write(CART, []);
    return id;
  },
};
