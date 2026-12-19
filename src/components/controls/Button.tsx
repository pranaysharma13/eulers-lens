"use client";

import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";

export function Button({
  variant = "secondary",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  // Pills. A button with aria-pressed="true" (a selected preset or rule) is filled with ink.
  const base =
    "inline-flex min-h-9 items-center justify-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors pointer-coarse:min-h-11 disabled:cursor-not-allowed disabled:opacity-50";
  const look =
    variant === "primary"
      ? "bg-accent text-on-accent hover:opacity-90"
      : "border border-border bg-surface hover:border-fg aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent";
  return <button type="button" className={[base, look, className].filter(Boolean).join(" ")} {...rest} />;
}

export function ResetButton({ onReset }: { onReset: () => void }) {
  return (
    <Button onClick={onReset} data-testid="reset">
      Reset
    </Button>
  );
}
