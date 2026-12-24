"use client";
import type { ReactNode } from "react";
import { Button } from "@/lib/components/ui/button";

/** 하나만 고르는 단추 묶음. 향, 크기, 포장이 함께 쓴다. */
export function Choices({
  title,
  photos,
  children,
}: {
  title: string;
  photos?: boolean;
  children: ReactNode;
}) {
  return (
    <fieldset className="pf-choices" data-photos={photos || undefined}>
      <legend>{title}</legend>
      <div>{children}</div>
    </fieldset>
  );
}

export function Choice({
  pressed,
  disabled,
  onClick,
  children,
}: {
  pressed: boolean;
  disabled?: boolean;
  onClick(): void;
  children: ReactNode;
}) {
  return (
    <Button
      variant="plain"
      size="none"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
