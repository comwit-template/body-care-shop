import { Suspense } from "react";
import { buildMetadata, siteConfig } from "@/lib/seo";
import Home, { HomeLabel } from "@/services/app/page/home";

// 배너와 진열은 요청 시점에 SSR 되고(SEO), 라벨 새기기는 자기 Suspense 안에서 `.suspend()` 한다.
// 앱 안에서 돌아오면 캐시로 바로 그린다(page.ai.md → Lists).
export const metadata = {
  ...buildMetadata({ path: "/" }),
  title: { absolute: siteConfig.title },
};

export default function Page() {
  return (
    <Home
      label={
        <Suspense fallback={null}>
          <HomeLabel />
        </Suspense>
      }
    />
  );
}
