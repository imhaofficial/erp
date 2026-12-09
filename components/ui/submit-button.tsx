"use client";

import { Loader2 } from "lucide-react";

export function SubmitButton({
  loading,
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      disabled={loading || rest.disabled}
      className={[
        "inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-[13px] font-medium",
        "bg-teal-900 text-white transition-colors hover:bg-teal-800",
        "disabled:cursor-not-allowed disabled:opacity-70",
        className ?? "",
      ].join(" ")}
      {...rest}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}
