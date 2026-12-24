import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Label from "@/services/app/page/label";

export const metadata = buildMetadata({
  title: storefrontText.label,
  description: "향과 크기를 고르고 받는 사람의 이름을 라벨에 새겨 보세요.",
  path: "/label",
});

export default function Page({ searchParams }: PageProps<"/label">) {
  return <Label searchParams={searchParams} />;
}
