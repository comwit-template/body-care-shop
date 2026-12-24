"use client";
import { useState } from "react";
import type { LabelPrint } from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";
import { LabelPhoto } from "@/services/app/_components/label-photo";

/** 넓은 화면에서는 위아래로 이어 놓고, 휴대폰에서는 옆으로 넘기며 몇 번째인지 보여 준다. */
export function Gallery({
  name,
  front,
  print,
  rest,
}: {
  name: string;
  front: ImageAsset | null;
  print: LabelPrint | null;
  rest: ImageAsset[];
}) {
  const [index, setIndex] = useState(0);
  const count = rest.length + (front ? 1 : 0);
  return (
    <div className="pf-gallery">
      <div
        className="shop-gallery"
        onScroll={({ currentTarget: rail }) =>
          setIndex(Math.round(rail.scrollLeft / rail.clientWidth))
        }
      >
        {front && (
          <LabelPhoto
            image={front}
            print={print}
            alt={name}
            sizes="(max-width: 768px) 100vw, 50vw"
            eager
          />
        )}
        {rest.map((image, i) => (
          <img
            key={image.url}
            src={image.url}
            width={image.width}
            height={image.height}
            alt={`${name} ${i + 2}`}
            loading="lazy"
          />
        ))}
      </div>
      {count > 1 && (
        <p aria-hidden="true">
          {index + 1} / {count}
        </p>
      )}
    </div>
  );
}
