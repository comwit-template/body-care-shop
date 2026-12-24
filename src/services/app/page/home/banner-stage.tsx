"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { LabelPrint } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";
import type { StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";
import { LabelPhoto } from "@/services/app/_components/label-photo";

type Banner = StorefrontView["banners"][number];
const nameOf = (banner: Banner) =>
  banner.title || banner.product?.name || banner.alt;

/** 배너 사진 속 라벨에 찍는 글. 상품의 라벨 글을 그대로 쓰고 자리만 배너마다 다르다. */
function printOf({ engraved, product }: Banner, mobile: boolean) {
  const mark = mobile ? engraved?.mobileMark : engraved?.mark;
  const print = product?.detail.print;
  return mark && print
    ? ({
        mark,
        title: print.title,
        line: print.line,
        text: engraved?.text ?? "",
      } satisfies LabelPrint)
    : null;
}

/**
 * 손동작과 향이 바뀌는 큰 배너. 오른쪽 향 이름을 누르거나 옆으로 밀어 넘긴다.
 * 손대지 않으면 6초마다 다음으로 넘어간다(움직임을 줄인 기기에서는 넘어가지 않는다).
 */
export function BannerStage({ banners }: { banners: Banner[] }) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const current = Math.min(index, banners.length - 1);

  const choose = (next: number) => {
    setAuto(false);
    setIndex((next + banners.length) % banners.length);
  };
  return (
    <section
      aria-label={text.banners}
      className="pf-stage"
      data-auto={auto || undefined}
      onTouchStart={({ touches }) => {
        start.current = { x: touches[0].clientX, y: touches[0].clientY };
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!start.current || banners.length < 2) return;
        const x = changedTouches[0].clientX - start.current.x;
        const y = changedTouches[0].clientY - start.current.y;
        if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5)
          choose(current + (x < 0 ? 1 : -1));
      }}
    >
      {banners.map((banner, i) => (
        <Link
          key={banner.image.url + i}
          href={banner.href}
          className="pf-banner"
          data-current={i === current || undefined}
          aria-hidden={i === current ? undefined : true}
          tabIndex={i === current ? undefined : -1}
          style={{ background: banner.color }}
        >
          <span className="pf-banner-photo" data-wide>
            <LabelPhoto
              image={banner.image}
              print={printOf(banner, false)}
              alt={banner.alt}
              eager={i === 0}
            />
          </span>
          <span className="pf-banner-photo" data-tall>
            <LabelPhoto
              image={banner.mobileImage ?? banner.image}
              print={printOf(banner, true)}
              alt={banner.alt}
              eager={i === 0}
            />
          </span>
          {(banner.text || banner.title) && (
            <span className="pf-banner-text">
              <strong>{banner.text || banner.title}</strong>
              <small>{banner.product?.name ?? nameOf(banner)}</small>
            </span>
          )}
        </Link>
      ))}
      {banners.length > 1 && (
        <div className="pf-scents" role="group" aria-label="배너 고르기">
          {banners.map((banner, i) => (
            <Button
              key={banner.image.url + i}
              variant="plain"
              size="none"
              aria-pressed={i === current}
              onClick={() => choose(i)}
            >
              <span>{nameOf(banner)}</span>
              <i
                aria-hidden="true"
                onAnimationEnd={() => setIndex((i + 1) % banners.length)}
              />
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}
