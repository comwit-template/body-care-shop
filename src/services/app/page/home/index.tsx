"use client";
import { Suspense, type ReactNode } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { HomeContent } from "./content";
import { HomeSkeleton } from "./skeleton";
export { HomeLabel } from "./home-label";

export default function Home({ label }: { label?: ReactNode }) {
  return (
    <AppScreen>
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent label={label} />
      </Suspense>
    </AppScreen>
  );
}
