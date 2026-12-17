"use client";

import React, { useId } from "react";
import { cn } from "@/lib/cn";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function InputField({
  label,
  error,
  helperText,
  id,
  className,
  ...props
}: InputFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}

      <input
        id={inputId}
        className={cn(
          "w-full h-11 px-4 rounded-xl bg-white text-slate-900 placeholder-slate-400",
          "border transition duration-200 outline-none",
          error
            ? "border-rose-400 focus:border-rose-400"
            : "border-slate-300 focus:border-emerald-500",
          className
        )}
        {...props}
      />

      {error ? (
        <p className="text-xs text-rose-400">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500">{helperText}</p>
      ) : null}
    </div>
  );
}