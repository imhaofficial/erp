"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "cn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function Panel({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <Card className={cn("erp-panel", className)}>
      <CardHeader className="flex-row items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div>
          <CardTitle className="text-[12.5px] font-semibold text-slate-800">{title}</CardTitle>
          {description ? <p className="mt-0.5 text-[10px] text-slate-400">{description}</p> : null}
        </div>
        {action}
      </CardHeader>
      <CardContent className={cn("px-4 py-3", contentClassName)}>{children}</CardContent>
    </Card>
  );
}

export function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="panel-link">
      {children} <ChevronRight />
    </Link>
  );
}

export function ChartCard({
  title,
  description,
  action,
  footer,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("erp-panel", className)}>
      <CardHeader className="flex-row items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div>
          <CardTitle className="text-[12.5px] font-semibold text-slate-800">{title}</CardTitle>
          {description ? <p className="mt-0.5 text-[10px] text-slate-400">{description}</p> : null}
        </div>
        {action}
      </CardHeader>
      <CardContent className="px-3 py-3">{children}</CardContent>
      {footer ? <div className="border-t border-slate-100 px-4 py-2">{footer}</div> : null}
    </Card>
  );
}

export function DataList({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-col gap-0.5 border-b border-dashed border-slate-100 pb-1.5">
          <dt className="text-[9.5px] uppercase tracking-wide text-slate-400">{row.label}</dt>
          <dd className="text-[11.5px] font-medium text-slate-700">{row.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function NonBreaking({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap">{children}</span>;
}
