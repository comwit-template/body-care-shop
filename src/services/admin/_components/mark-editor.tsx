"use client";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import type { Mark } from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";

const FIELDS = [
  ["left", "왼쪽 (%)", 0, 100],
  ["top", "위 (%)", 0, 100],
  ["width", "너비 (%)", 2, 100],
  ["height", "높이 (%)", 2, 100],
  ["turn", "기울기 (도)", -180, 180],
  ["bend", "둥글기 (0–80)", 0, 80],
] as const;

export const newMark = (): Mark => ({
  left: 35,
  top: 35,
  width: 30,
  height: 30,
  turn: 0,
  bend: 0,
});

/** 사진 위 네모를 라벨에 맞춘다. 이 자리에 이름과 새긴 글이 찍혀 보인다. */
export function MarkEditor({
  image,
  mark,
  onChange,
}: {
  image: ImageAsset;
  mark: Mark;
  onChange(mark: Mark): void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
      <div className="relative self-start overflow-hidden">
        <img
          src={image.thumb ?? image.url}
          width={image.width}
          height={image.height}
          alt="라벨 자리"
          className="h-auto w-full"
        />
        <span
          aria-hidden="true"
          className="absolute border-2 border-primary"
          style={{
            left: `${mark.left}%`,
            top: `${mark.top}%`,
            width: `${mark.width}%`,
            height: `${mark.height}%`,
            rotate: `${mark.turn}deg`,
          }}
        />
      </div>
      <div className="grid grid-cols-2 content-start gap-3 lg:grid-cols-3">
        {FIELDS.map(([key, label, min, max]) => (
          <TextField key={key} label={label}>
            <Input
              type="number"
              step={0.1}
              min={min}
              max={max}
              value={mark[key]}
              onChange={(event) =>
                onChange({ ...mark, [key]: Number(event.target.value) })
              }
              required
            />
          </TextField>
        ))}
      </div>
    </div>
  );
}
