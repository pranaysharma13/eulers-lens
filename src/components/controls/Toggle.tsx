"use client";

import { useId, type ReactNode } from "react";

interface ToggleProps {
  label: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  testId?: string;
}

/** A checkbox styled as a switch. */
export function Toggle({ label, checked, onChange, testId }: ToggleProps) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <label htmlFor={id} className="cursor-pointer">
        {label}
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        data-testid={testId}
        onChange={(e) => onChange(e.target.checked)}
        className="el-switch"
      />
    </div>
  );
}
