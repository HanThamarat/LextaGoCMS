"use client";

import { useState } from "react";
import { Input, type InputProps } from "./Input";

/** Input with the "Show / Hide" toggle from Figma (Admin · Sign in). */
export type PasswordInputProps = Omit<InputProps, "type" | "endAdornment"> & {
  showLabel: string;
  hideLabel: string;
};

export function PasswordInput({ showLabel, hideLabel, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          className="rounded-sm px-3 py-2 text-label-s text-indigo-400 transition-colors hover:text-indigo-300 focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          {visible ? hideLabel : showLabel}
        </button>
      }
    />
  );
}
