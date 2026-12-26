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
  const { product, option } = use(searchParams);
  const first = typeof product === "string" ? product : undefined;
  const initialOption = typeof option === "string" ? option : "";
  // 상세의 옵션 시트에서 넘어올 때는 시트가 닫힌 뒤 목록을 읽는다.
  const list = useCatalog((s) =>
    initialOption ? s.list.load(LABEL_LIST) : s.list.suspend(LABEL_LIST),
  );
  if (list.isLoading) return <div className="pf-label" aria-busy="true" />;
  if (list.isError) return <p role="alert">{list.error}</p>;
  const products = list.data.items.filter(({ detail }) => detail.label);
  if (!products.length) return <EmptyState title={text.empty} />;
  return (
    <LabelTool
      key={JSON.stringify([first, initialOption])}
      products={products}
      first={first}
      initialOption={initialOption}
      page
    />
  );
}
