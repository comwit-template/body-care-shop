"use client";
import { useState, type ReactNode } from "react";
import type { ImageAsset } from "@/lib/image";
import type { StorefrontInput } from "@/lib/storefront";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { ImageField, MarkEditor, newMark } from "@/services/admin/_components";
import { ProductPicker } from "./product-picker";

/** 사진과 이름이 있는 줄을 올리고, 고치고, 옮기고, 뺀다. 제형과 욕실 사진이 함께 쓴다. */
function PhotoCards<T extends { image: ImageAsset; title: string }>({
  label,
  helperText,
  max,
  items,
  create,
  onChange,
  children,
}: {
  label: string;
  helperText: string;
  max: number;
  items: T[];
  create(image: ImageAsset): T;
  onChange(items: T[]): void;
  children(
    item: T,
    index: number,
    update: (patch: Partial<T>) => void,
  ): ReactNode;
}) {
  const update = (index: number, patch: Partial<T>) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  const swap = (index: number, other: number) => {
    const next = [...items];
    [next[index], next[other]] = [next[other], next[index]];
    onChange(next);
  };
  return (
    <div className="space-y-5">
      {items.map((item, index) => (
        <section
          key={item.image.url + index}
          className="flex gap-4 border-b border-border pb-5"
        >
          <img
            src={item.image.thumb ?? item.image.url}
            width={item.image.width}
            height={item.image.height}
            alt=""
            className="h-36 w-28 object-cover"
          />
          <div className="flex-1 space-y-3">
            <TextField label={`${label} ${index + 1} 이름`} required>
              <Input
                value={item.title}
                maxLength={40}
                onChange={(event) =>
                  update(index, { title: event.target.value } as Partial<T>)
                }
              />
            </TextField>
            {children(item, index, (patch) => update(index, patch))}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={index === 0}
                onClick={() => swap(index, index - 1)}
              >
                위로
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={index === items.length - 1}
                onClick={() => swap(index, index + 1)}
              >
                아래로
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                삭제
              </Button>
            </div>
          </div>
        </section>
      ))}
      <ImageField
        label={`${label} 사진 추가`}
        helperText={helperText}
        disabled={items.length >= max}
        onImage={(image) => onChange([...items, create(image)])}
      />
    </div>
  );
}

type Draft = Pick<StorefrontInput, "closeups" | "looks">;

export function PhotoCardsEditor({
  draft,
  onChange,
}: {
  draft: Draft;
  onChange(patch: Partial<Draft>): void;
}) {
  const [picking, setPicking] = useState<number | null>(null);
  const look = picking === null ? undefined : draft.looks[picking];
  return (
    <>
      <section className="space-y-4">
        <h3 className="text-title-md">제형</h3>
        <PhotoCards
          label="제형"
          helperText="네모난 1:1 사진을 올리세요. 네 장이 보기 좋습니다. 최대 12장입니다."
          max={12}
          items={draft.closeups}
          create={(image) => ({ image, title: "", href: "/products" })}
          onChange={(closeups) => onChange({ closeups })}
        >
          {(item, index, update) => (
            <TextField label={`제형 ${index + 1} 연결 주소`} required>
              <Input
                value={item.href}
                onChange={(event) => update({ href: event.target.value })}
              />
            </TextField>
          )}
        </PhotoCards>
      </section>
      <section className="space-y-4">
        <h3 className="text-title-md">욕실에서</h3>
        <PhotoCards
          label="욕실"
          helperText="가로 사진과 세로 사진을 섞어 세 장쯤 올리면 같은 높이로 나란히 놓입니다. 최대 24장입니다."
          max={24}
          items={draft.looks}
          create={(image) => ({ image, title: "", productIds: [], labels: [] })}
          onChange={(looks) => onChange({ looks })}
        >
          {(item, index, update) => (
            <>
              <Button
                size="sm"
                aria-pressed={picking === index}
                onClick={() => setPicking(picking === index ? null : index)}
              >
                상품 {item.productIds.length}개 고르기
              </Button>
              {item.labels.map(({ productId, mark }, i) => (
                <div key={productId + i} className="space-y-2">
                  <MarkEditor
                    image={item.image}
                    mark={mark}
                    onChange={(mark) =>
                      update({
                        labels: item.labels.map((label, n) =>
                          n === i ? { ...label, mark } : label,
                        ),
                      })
                    }
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      update({ labels: item.labels.filter((_, n) => n !== i) })
                    }
                  >
                    라벨 글 {i + 1} 빼기
                  </Button>
                </div>
              ))}
              {item.productIds.length > item.labels.length && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const productId = item.productIds.find(
                      (id) => !item.labels.some((l) => l.productId === id),
                    );
                    if (productId)
                      update({
                        labels: [
                          ...item.labels,
                          { productId, mark: newMark() },
                        ],
                      });
                  }}
                >
                  사진 속 라벨에 상품 이름 넣기
                </Button>
              )}
            </>
          )}
        </PhotoCards>
        {look && picking !== null && (
          <ProductPicker
            title={look.title || `욕실 ${picking + 1}`}
            limit={8}
            selected={look.productIds}
            onChange={(productIds) =>
              onChange({
                looks: draft.looks.map((item, i) =>
                  i === picking
                    ? {
                        ...item,
                        productIds,
                        // 뺀 상품의 라벨 글도 함께 뺀다.
                        labels: item.labels.filter(({ productId }) =>
                          productIds.includes(productId),
                        ),
                      }
                    : item,
                ),
              })
            }
          />
        )}
      </section>
    </>
  );
}
