"use client";
import { LabelTool } from "@/services/app/_components/label-tool";
import { useCatalog } from "@/services/app/state/catalog";

/** 라벨을 새길 수 있는 상품을 찾는 조회. 홈과 라벨 새기기 화면이 같은 캐시를 쓴다. */
export const LABEL_LIST = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 100 },
};

/** 홈의 라벨 새기기. */
export function HomeLabel() {
  const list = useCatalog((s) => s.list.suspend(LABEL_LIST));
  return <LabelTool products={list.data.items} />;
}
