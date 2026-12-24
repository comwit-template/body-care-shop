"use client";
import { useId, type CSSProperties } from "react";
import type { LabelPrint } from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";
import { shopInfo } from "@/lib/shop-info";

const INK = "#1c1b16";
/** 라벨 너비를 100으로 볼 때 글이 쓸 수 있는 너비와 왼쪽 여백. */
const PAD = 8.5;
const ROOM = 100 - PAD * 2;
/** 서체를 재지 않고 어림한 글자 너비(글씨 크기 1 기준). 서버와 브라우저가 같은 크기로 그린다. */
const advance = (char: string) =>
  /\p{Script=Hangul}/u.test(char)
    ? 0.88
    : /[A-Z&@MW]/.test(char)
      ? 0.72
      : /[ .,'’!~()·-]/.test(char)
        ? 0.3
        : 0.57;
const widthOf = (line: string) =>
  [...line].reduce((sum, char) => sum + advance(char), 0);

/** 한 줄이 너무 작아지면 빈칸에서 두 줄로 나눈다. */
function setType(text: string, largest: number, oneLine: boolean) {
  const size = (lines: string[]) =>
    Math.min(largest, ROOM / Math.max(...lines.map(widthOf)));
  const words = text.split(" ");
  const choices = [
    [text],
    ...(oneLine ? [] : words)
      .slice(1)
      .map((_, i) => [
        words.slice(0, i + 1).join(" "),
        words.slice(i + 1).join(" "),
      ]),
  ];
  const lines = choices.reduce((best, next) =>
    size(next) > size(best) + 1.5 ? next : best,
  );
  return { lines, size: size(lines) };
}

const STRIPS = 14;
/** 병에 감긴 라벨은 가장자리로 갈수록 좁아 보인다. 글을 세로로 얇게 나눠 자리마다 그만큼 줄인다. */
function strips(bend: number) {
  const half = (bend * Math.PI) / 180;
  const place = (x: number) =>
    50 + (50 * Math.sin((x / 50 - 1) * half)) / Math.sin(half);
  return Array.from({ length: STRIPS }, (_, i) => {
    const from = (100 / STRIPS) * i;
    const to = from + 100 / STRIPS;
    const scale = (place(to) - place(from)) / (to - from);
    return { from, to, scale, move: place(from) - from * scale };
  });
}

/** 라벨에 찍은 글. 종이와 금속의 명암이 비치게 사진에 곱해 얹는다. */
function Printed({
  print,
  image,
  hint,
}: {
  print: LabelPrint;
  image: ImageAsset;
  hint?: string;
}) {
  const id = useId();
  const { mark, title, line } = print;
  const text = print.text || hint || "";
  const height =
    (100 * mark.height * image.height) / (mark.width * image.width);
  const low = height < 100;
  const middle = setType(text || title, low ? 15 : 20, low);
  const lead = middle.size * 1.12;
  const top = low ? 15 : 17;
  // 가운데 글은 상표와 아래 줄 사이의 눈높이에 놓는다.
  const first =
    (top + height - (text && !low ? 20 : 11)) / 2 +
    middle.size * 0.38 -
    ((middle.lines.length - 1) * lead) / 2;
  const words = (
    <>
      <text x={PAD} y={top} fontSize={low ? 9 : 10} className="pf-print-brand">
        {shopInfo.wordmark}
      </text>
      <g
        opacity={print.text || !hint ? 1 : 0.3}
        fontSize={middle.size}
        className="pf-print-text"
      >
        {middle.lines.map((words, i) => (
          <text key={i} x={PAD} y={first + lead * i}>
            {words}
          </text>
        ))}
      </g>
      <g fontSize={low ? 6.6 : 7} className="pf-print-line">
        {text && !low && (
          <text x={PAD} y={height - PAD - 9}>
            {title}
          </text>
        )}
        <text x={PAD} y={height - PAD}>
          {text && low ? title : line}
        </text>
      </g>
    </>
  );
  return (
    <svg
      className="pf-print"
      viewBox={`0 0 100 ${height}`}
      aria-hidden="true"
      style={{
        left: `${mark.left}%`,
        top: `${mark.top}%`,
        width: `${mark.width}%`,
        height: `${mark.height}%`,
        rotate: mark.turn ? `${mark.turn}deg` : undefined,
      }}
      fill={INK}
    >
      {mark.bend ? (
        <>
          <defs>
            <g id={id}>{words}</g>
            {strips(mark.bend).map(({ from, to }, i) => (
              <clipPath key={i} id={`${id}${i}`}>
                <rect x={from} y={0} width={to - from + 0.25} height={height} />
              </clipPath>
            ))}
          </defs>
          {strips(mark.bend).map(({ scale, move }, i) => (
            <g key={i} transform={`matrix(${scale} 0 0 1 ${move} 0)`}>
              <g clipPath={`url(#${id}${i})`}>
                <use href={`#${id}`} />
              </g>
            </g>
          ))}
        </>
      ) : (
        words
      )}
    </svg>
  );
}

/**
 * 라벨 글이 찍힌 사진. 라벨 자리(`print.mark`)는 관리자에서 맞춘다.
 * `hint` 는 아직 글을 쓰지 않았을 때 옅게 보이는 보기 글이다.
 */
export function LabelPhoto({
  image,
  print,
  alt,
  sizes,
  hint,
  eager,
  small,
}: {
  image: ImageAsset;
  /** 라벨이 여럿 보이는 사진이면 여러 개를 준다. */
  print: LabelPrint | LabelPrint[] | null;
  alt: string;
  sizes?: string;
  hint?: string;
  eager?: boolean;
  /** 장바구니처럼 작게 놓는 자리. 작은 사진만 받는다. */
  small?: boolean;
}) {
  const { thumb, url, width, height } = image;
  const prints = [print ?? []].flat();
  const engraved = prints.find(({ text }) => text)?.text;
  return (
    <span
      className="pf-photo"
      style={
        {
          aspectRatio: `${width} / ${height}`,
          "--ratio": width / height,
        } as CSSProperties
      }
    >
      <img
        src={small ? (thumb ?? url) : url}
        srcSet={thumb && !small ? `${thumb} 560w, ${url} ${width}w` : undefined}
        sizes={thumb && !small ? sizes : undefined}
        width={width}
        height={height}
        alt={engraved ? `${alt}, 라벨에 ${engraved}` : alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
      {prints.map((item, index) => (
        <Printed key={index} print={item} image={image} hint={hint} />
      ))}
    </span>
  );
}
