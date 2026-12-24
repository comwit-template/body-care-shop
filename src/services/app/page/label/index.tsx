"use client";
import { Suspense, use } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { storefrontText as text } from "@/lib/ui-text";
import { LabelTool } from "@/services/app/_components/label-tool";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { LABEL_LIST } from "@/services/app/page/home/home-label";
import { useCatalog } from "@/services/app/state/catalog";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** 라벨 새기기. `?product=` 로 오면 그 상품부터 보여 준다. */
export default function Label({ searchParams }: Props) {
  return (
    <AppScreen>
      <main className="pf-label-page">
        <Suspense fallback={<div className="pf-label" aria-busy="true" />}>
          <Tool searchParams={searchParams} />
        </Suspense>
        <ShopFooter />
      </main>
    </AppScreen>
  );
}

function Tool({ searchParams }: Props) {
  const { product } = use(searchParams);
  const list = useCatalog((s) => s.list.suspend(LABEL_LIST));
  if (list.isError) return <p role="alert">{list.error}</p>;
  const products = list.data.items.filter(({ detail }) => detail.label);
  if (!products.length) return <EmptyState title={text.empty} />;
  const first = typeof product === "string" ? product : undefined;
  return <LabelTool key={first} products={products} first={first} page />;
}
