"use client";

import { useId } from "react";
import { fmt } from "@/lib/format";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  /** Text for screen readers, e.g. "h = 0.5". Defaults to the formatted value. */
  valueText?: string;
  /** What the page shows for the value, when a plain number is not the best form ("2 min 40 s", "π/2"). */
  display?: string;
  disabled?: boolean;
  testId?: string;
}

export function Slider({ label, value, min, max, step, onChange, valueText, display, disabled, testId }: SliderProps) {
  const id = useId();
  const f = fmt(value);
  const shown = display ?? (f.approx ? `≈ ${f.text}` : f.text);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output htmlFor={id} className="font-mono tabular-nums text-muted">
          {shown}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={valueText ?? `${label} = ${shown}`}
        data-testid={testId}
        onChange={(e) => onChange(Number(e.target.value))}
        className="el-range w-full"
      />
    </div>
  );
}
