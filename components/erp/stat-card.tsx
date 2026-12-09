"use client";

import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "cn";

type Tone = "teal" | "amber" | "rose" | "blue" | "violet" | "green" | "slate";

const toneMap: Record<Tone, string> = {
  teal: "bg-teal-50 text-teal-700 border-teal-100",
  amber: "bg-amber-50 text-amber-700 border-amber-100",
  rose: "bg-rose-50 text-rose-700 border-rose-100",
  blue: "bg-sky-50 text-sky-700 border-sky-100",
  violet: "bg-violet-50 text-violet-700 border-violet-100",
  green: "bg-emerald-50 text-emerald-700 border-emerald-100",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export function StatCard({
  label,
  value,
  sub,
  icon,
  trend,
  tone = "teal",
  onClick,
  className,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: ReactNode;
  trend?: { value: string; direction?: "up" | "down" | "flat" };
  tone?: Tone;
  onClick?: () => void;
  className?: string;
}) {
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      onClick={onClick}
      className={cn(
        "kpi-card text-left",
        onClick && "cursor-pointer",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        {icon ? <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg border", toneMap[tone])}>{icon}</span> : <span />}
        {trend ? (
          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700">
            {trend.direction === "down" ? <ArrowDownRight className="size-3" /> : trend.direction === "flat" ? <Minus className="size-3" /> : <ArrowUpRight className="size-3" />}
            {trend.value}
          </span>
        ) : null}
      </div>
      <div className="mt-3">
        <div className="kpi-value">{value}</div>
        <div className="kpi-label">{label}</div>
        {sub ? <div className="kpi-sub">{sub}</div> : null}
      </div>
    </Wrapper>
  );
}

export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)}>
      {children}
    </div>
  );
}
