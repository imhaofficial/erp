"use client";

import Link from "next/link";
import { ChevronRight, Download, Printer } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { downloadCsv, printPage } from "@/lib/export";

export type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
  actions?: ReactNode;
  exportRows?: Record<string, unknown>[];
  exportName?: string;
  onPrint?: () => void;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  actions,
  exportRows,
  exportName,
  onPrint,
}: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-slate-200/80 pb-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {breadcrumbs?.length ? (
          <nav className="mb-2 flex flex-wrap items-center gap-1 text-[10px] text-slate-500" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="size-3 text-slate-300" />}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-teal-700">
                    {crumb.label}
                  </Link>
                ) : (
                  <span>{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}
        {eyebrow && <p className="eyebrow uppercase">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-description max-w-3xl">{description}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {exportRows?.length ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadCsv(exportRows, `${exportName ?? title.toLowerCase().replace(/\s+/g, "-")}.csv`)}
          >
            <Download data-icon="inline-start" /> Export
          </Button>
        ) : null}
        <Button variant="outline" size="sm" onClick={onPrint ?? printPage}>
          <Printer data-icon="inline-start" /> Print
        </Button>
        {actions}
      </div>
    </div>
  );
} 
