"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { cn } from "cn";

export function DetailLayout({
  title,
  subtitle,
  meta,
  backHref,
  backLabel,
  badges,
  actions,
  tabs,
  activeTab,
  onTabChange,
  children,
  sidebar,
}: {
  title: string;
  subtitle?: string;
  meta?: { label: string; value: ReactNode }[];
  backHref: string;
  backLabel: string;
  badges?: ReactNode;
  actions?: ReactNode;
  tabs?: { id: string; label: string; count?: number }[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  children: ReactNode;
  sidebar?: ReactNode;
}) {
  return (
    <div>
      <div className="mb-4">
        <Link href={backHref} className="mb-2 inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 hover:text-teal-700">
          <ArrowLeft className="size-3" /> {backLabel}
        </Link>
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[19px] font-semibold leading-tight text-slate-800">{title}</h1>
              {badges}
            </div>
            {subtitle ? <p className="mt-1 text-[11px] text-slate-500">{subtitle}</p> : null}
            {meta?.length ? (
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {meta.map((item) => (
                  <div key={item.label} className="flex flex-col gap-0.5">
                    <span className="text-[9px] uppercase tracking-wide text-slate-400">{item.label}</span>
                    <span className="text-[11px] font-medium text-slate-700">{item.value}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      </div>
      {tabs?.length ? (
        <div className="mb-4 flex gap-1 overflow-x-auto border-b border-slate-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange?.(tab.id)}
              className={cn(
                "relative whitespace-nowrap px-3 py-2 text-[11px] font-medium transition",
                activeTab === tab.id ? "text-teal-700" : "text-slate-500 hover:text-slate-700",
              )}
            >
              {tab.label}
              {typeof tab.count === "number" ? (
                <span className={cn("ml-1.5 rounded px-1 py-0.5 text-[9px]", activeTab === tab.id ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-500")}>
                  {tab.count}
                </span>
              ) : null}
              {activeTab === tab.id ? <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-teal-600" /> : null}
            </button>
          ))}
        </div>
      ) : null}
      {sidebar ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">{children}</div>
          <aside className="flex flex-col gap-4">{sidebar}</aside>
        </div>
      ) : (
        <div className="flex flex-col gap-4">{children}</div>
      )}
    </div>
  );
}

export function RelatedLinks({ title, links }: { title: string; links: { label: string; href: string; meta?: string }[] }) {
  return (
    <div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{title}</p>
      <div className="flex flex-col">
        {links.length ? (
          links.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="flex items-center justify-between gap-2 border-b border-slate-100 py-1.5 text-[11px] text-slate-600 last:border-0 hover:text-teal-700"
            >
              <span className="truncate">{link.label}</span>
              <span className="flex shrink-0 items-center gap-1 text-[9.5px] text-slate-400">
                {link.meta} <ChevronRight className="size-3" />
              </span>
            </Link>
          ))
        ) : (
          <p className="text-[10.5px] text-slate-400">No linked records yet.</p>
        )}
      </div>
    </div>
  );
}
