"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export const Field = forwardRef<HTMLInputElement, Props>(function Field(
  { label, hint, error, id, type = "text", className, ...rest },
  ref,
) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && show ? "text" : type;
  const inputId = id ?? rest.name ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label
          htmlFor={inputId}
          className="text-[12.5px] font-medium text-stone-800"
        >
          {label}
        </label>
        {hint && (
          <span className="font-mono text-[10px] text-stone-400">{hint}</span>
        )}
      </div>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={inputType}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={[
            "block w-full rounded-md border bg-white px-3 py-2.5 text-[13.5px] text-stone-900",
            "placeholder:text-stone-400",
            "focus:outline-none focus:ring-2 focus:ring-teal-800/20 focus:border-teal-800",
            "transition-colors",
            error
              ? "border-red-300 focus:border-red-500 focus:ring-red-500/15"
              : "border-stone-300",
            isPassword ? "pr-10" : "",
            className ?? "",
          ].join(" ")}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute inset-y-0 right-2 my-auto grid h-7 w-7 place-items-center rounded text-stone-400 hover:text-stone-700"
            tabIndex={-1}
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>
      {error && (
        <p
          id={`${inputId}-error`}
          className="mt-1.5 text-[11.5px] text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
});
