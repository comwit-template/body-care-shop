"use client";
import { Trash2 } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import type { ProductDetail, ProductInput } from "@/lib/commerce";
import { ImageField, MarkEditor, newMark } from "@/services/admin/_components";

type Label = NonNullable<ProductDetail["label"]>;
const replace = <T,>(items: T[], index: number, patch: Partial<T>) =>
  items.map((item, i) => (i === index ? { ...item, ...patch } : item));

/** 첫 사진의 라벨에 찍는 상품 이름과 자리. */
export function PrintEditor({
  draft,
  onChange,
}: {
  draft: ProductInput;
  onChange(print: ProductDetail["print"]): void;
}) {
  const { print } = draft.detail;
  const front = draft.images[0];
  if (!print || !front)
    return (
      <div className="space-y-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!front}
          onClick={() => onChange({ mark: newMark(), title: "", line: "" })}
        >
          라벨 글 넣기
        </Button>
        <p className="text-body-sm text-muted-foreground">
          라벨이 빈 상품 사진을 첫 장에 올리면 그 위에 이름을 찍어 보여 줍니다.
        </p>
      </div>
    );
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <TextField label="라벨 이름">
          <Input
            placeholder="lemon pith"
            maxLength={30}
            value={print.title}
            onChange={(event) =>
              onChange({ ...print, title: event.target.value })
            }
          />
        </TextField>
        <TextField label="아래 줄">
          <Input
            placeholder="hand cream"
            maxLength={30}
            value={print.line}
            onChange={(event) =>
              onChange({ ...print, line: event.target.value })
            }
          />
        </TextField>
      </div>
      <MarkEditor
        image={front}
        mark={print.mark}
        onChange={(mark) => onChange({ ...print, mark })}
      />
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => onChange(null)}
      >
        라벨 글 빼기
      </Button>
    </div>
  );
}

/** 라벨 새기기: 글자 수, 포장과 가격, 크기·포장마다 보여 줄 사진. */
export function LabelEditor({
  draft,
  onChange,
}: {
  draft: ProductInput;
  onChange(label: Label | null): void;
}) {
  const { label } = draft.detail;
  if (!label)
    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => onChange({ max: 12, wraps: [], views: [] })}
      >
        라벨 새기기 켜기
      </Button>
    );
  const sizes = [
    ...new Set(
      draft.skus.flatMap((sku) => sku.options.map((option) => option.value)),
    ),
  ].filter(Boolean);
  const choice = (
    title: string,
    values: string[],
    empty: string,
    value: string,
    pick: (value: string) => void,
  ) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="min-w-12 text-body-sm">{title}</span>
      {["", ...values].map((item) => (
        <Button
          key={item}
          type="button"
          size="sm"
          variant={item === value ? "default" : "outline"}
          aria-pressed={item === value}
          onClick={() => pick(item)}
        >
          {item || empty}
        </Button>
      ))}
    </div>
  );
  return (
    <div className="space-y-6">
      <TextField label="새길 수 있는 글자 수" className="max-w-48">
        <Input
          type="number"
          min={1}
          max={24}
          value={label.max}
          onChange={(event) =>
            onChange({ ...label, max: Number(event.target.value) })
          }
          required
        />
      </TextField>
      <div className="space-y-3">
        {label.wraps.map((wrap, index) => (
          <div key={index} className="grid grid-cols-[2fr_1fr_auto] gap-3">
            <Input
              aria-label={`포장 ${index + 1} 이름`}
              placeholder="선물 상자"
              maxLength={20}
              value={wrap.name}
              onChange={(event) => {
                const name = event.target.value;
                onChange({
                  ...label,
                  wraps: replace(label.wraps, index, { name }),
                  // 사진이 옛 이름에 남지 않게 함께 바꾼다.
                  views: label.views.map((view) =>
                    view.wrap === wrap.name && wrap.name
                      ? { ...view, wrap: name }
                      : view,
                  ),
                });
              }}
              required
            />
            <Input
              type="number"
              aria-label={`포장 ${index + 1} 가격`}
              min={0}
              step={100}
              value={wrap.price}
              onChange={(event) =>
                onChange({
                  ...label,
                  wraps: replace(label.wraps, index, {
                    price: Number(event.target.value),
                  }),
                })
              }
              required
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={`포장 ${index + 1} 제거`}
              onClick={() =>
                onChange({
                  ...label,
                  wraps: label.wraps.filter((_, i) => i !== index),
                  views: label.views.filter(
                    (view) => !wrap.name || view.wrap !== wrap.name,
                  ),
                })
              }
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={label.wraps.length >= 6}
          onClick={() =>
            onChange({
              ...label,
              wraps: [...label.wraps, { name: "", price: 0 }],
            })
          }
        >
          포장 추가
        </Button>
      </div>
      {label.views.map((view, index) => {
        const update = (patch: Partial<typeof view>) =>
          onChange({ ...label, views: replace(label.views, index, patch) });
        return (
          <div
            key={view.image.url + index}
            className="space-y-3 border-b border-border pb-6"
          >
            {choice("옵션", sizes, "모두", view.option, (option) =>
              update({ option }),
            )}
            {choice(
              "포장",
              label.wraps.map(({ name }) => name).filter(Boolean),
              "포장 없이",
              view.wrap,
              (wrap) => update({ wrap }),
            )}
            <MarkEditor
              image={view.image}
              mark={view.mark}
              onChange={(mark) => update({ mark })}
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() =>
                onChange({
                  ...label,
                  views: label.views.filter((_, i) => i !== index),
                })
              }
            >
              사진 빼기
            </Button>
          </div>
        );
      })}
      <ImageField
        label="새기기 사진 추가"
        helperText="라벨이 비어 있고 똑바로 보이는 4:5 사진입니다. 크기와 포장마다 한 장씩 올리세요."
        disabled={label.views.length >= 24}
        onImage={(image) =>
          onChange({
            ...label,
            views: [
              ...label.views,
              { option: "", wrap: "", image, mark: newMark() },
            ],
          })
        }
      />
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => onChange(null)}
      >
        라벨 새기기 끄기
      </Button>
    </div>
  );
}
