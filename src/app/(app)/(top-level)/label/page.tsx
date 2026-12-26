import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Label from "@/services/app/page/label";

export const metadata = buildMetadata({
  title: storefrontText.label,
  description: "향과 용량을 고르고 라벨 문구와 선물 포장을 미리 확인하세요.",
  path: "/label",
});

export default function Page({ searchParams }: PageProps<"/label">) {
  return <Label searchParams={searchParams} />;
}
