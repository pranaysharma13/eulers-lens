"use client";

import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";

export function Button({
  variant = "secondary",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const base =
    "inline-flex items-center justify-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
  const look =
    variant === "primary"
      ? "bg-accent text-on-accent hover:opacity-90"
      : "border border-border bg-surface hover:bg-bg";
  return <button type="button" className={[base, look, className].filter(Boolean).join(" ")} {...rest} />;
}

export function ResetButton({ onReset }: { onReset: () => void }) {
  return (
    <Button onClick={onReset} data-testid="reset">
      Reset
    </Button>
  );
}
