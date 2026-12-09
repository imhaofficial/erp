"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { Check, Download, FileText, Inbox, Paperclip, Printer, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { formatAED } from "@/lib/uae-data";
import { downloadCsv, printPage } from "@/lib/export";

/* ───────────────────────── EmptyState ───────────────────────── */

export function EmptyState({
  title = "Nothing here yet",
  description,
  icon,
  action,
  className,
}: {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 px-4 py-10 text-center", className)}>
      <span className="grid size-10 place-items-center rounded-full bg-slate-100 text-slate-400">
        {icon ?? <Inbox className="size-4" />}
      </span>
      <strong className="text-[12px] font-semibold text-slate-700">{title}</strong>
      {description ? <p className="max-w-[42ch] text-[10.5px] leading-relaxed text-slate-400">{description}</p> : null}
      {action}
    </div>
  );
}

/* ───────────────────────── CurrencyDisplay ───────────────────────── */

export function CurrencyDisplay({
  amount,
  tone,
  invert = false,
  className,
}: {
  amount: number;
  /** Colour hint: negative or outstanding balances read red, settlements green. */
  tone?: "auto" | "neutral" | "positive" | "negative";
  invert?: boolean;
  className?: string;
}) {
  const resolved = tone ?? "auto";
  const negative = resolved === "negative" || (resolved === "auto" && amount < 0);
  const positive = resolved === "positive" || (resolved === "auto" && amount > 0 && invert);
  return (
    <span
      className={cn(
        "tabular-nums",
        negative && "text-rose-600",
        positive && "text-emerald-700",
        className,
      )}
    >
      {formatAED(amount)}
    </span>
  );
}

/* ───────────────────────── ActivityTimeline ───────────────────────── */

export type TimelineItem = {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  tone?: "teal" | "amber" | "rose" | "slate";
};

const dotTone: Record<NonNullable<TimelineItem["tone"]>, string> = {
  teal: "bg-teal-600",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  slate: "bg-slate-300",
};

export function ActivityTimeline({ items, emptyLabel = "No activity recorded yet." }: { items: TimelineItem[]; emptyLabel?: string }) {
  if (!items.length) return <p className="text-[10.5px] text-slate-400">{emptyLabel}</p>;
  return (
    <ol className="relative flex flex-col gap-3 pl-4">
      <span className="absolute bottom-1 left-[3px] top-1 w-px bg-slate-200" aria-hidden />
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span className={cn("absolute -left-4 top-1.5 size-2 rounded-full ring-2 ring-white", dotTone[item.tone ?? "teal"])} />
          <strong className="block text-[10.5px] font-medium text-slate-700">{item.title}</strong>
          {item.description ? <span className="block text-[10px] leading-relaxed text-slate-500">{item.description}</span> : null}
          <span className="mt-0.5 block text-[9px] tabular-nums text-slate-400">{item.timestamp}</span>
        </li>
      ))}
    </ol>
  );
}

/* ───────────────────────── DocumentUploader ───────────────────────── */

export type UploadedFile = { name: string; size: string };

export function DocumentUploader({
  files,
  onChange,
  label = "Attach supporting document",
  hint = "PDF, JPG or PNG up to 5 MB. Files stay in this browser — nothing is uploaded.",
  accept = "application/pdf,image/*",
}: {
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  label?: string;
  hint?: string;
  accept?: string;
}) {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const next: UploadedFile[] = [];
    for (const file of Array.from(list)) {
      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} is larger than 5 MB.`);
        continue;
      }
      next.push({ name: file.name, size: `${Math.max(1, Math.round(file.size / 1024))} KB` });
    }
    setError(null);
    onChange([...files, ...next]);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed border-slate-300 px-3 py-2">
        <Paperclip className="size-3.5 text-slate-400" />
        <span className="min-w-0 flex-1">
          <strong className="block text-[10.5px] text-slate-700">{label}</strong>
          <span className="block text-[9px] text-slate-400">{hint}</span>
        </span>
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple
          className="sr-only"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <Button size="xs" variant="outline" onClick={() => document.getElementById(inputId)?.click()}>
          Browse
        </Button>
      </div>
      {error ? <p className="mt-1 text-[9.5px] text-rose-600">{error}</p> : null}
      {files.length ? (
        <ul className="mt-1.5 flex flex-col gap-1">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-1.5 rounded border border-slate-200 px-2 py-1 text-[10px] text-slate-600">
              <FileText className="size-3 text-slate-400" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="text-[9px] text-slate-400">{file.size}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                className="text-slate-400 hover:text-rose-600"
                onClick={() => onChange(files.filter((_, i) => i !== index))}
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ───────────────────────── DateRangePicker ───────────────────────── */

export function DateRangePicker({
  from,
  to,
  onChange,
  label = "Period",
}: {
  from: string;
  to: string;
  onChange: (range: { from: string; to: string }) => void;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-end gap-1.5" role="group" aria-label={label}>
      <label className="flex flex-col gap-0.5 text-[9px] uppercase tracking-wide text-slate-400">
        From
        <input type="date" className="h-8 rounded-md border border-slate-200 px-2 text-[11px] text-slate-700" value={from} onChange={(event) => onChange({ from: event.target.value, to })} />
      </label>
      <label className="flex flex-col gap-0.5 text-[9px] uppercase tracking-wide text-slate-400">
        To
        <input type="date" className="h-8 rounded-md border border-slate-200 px-2 text-[11px] text-slate-700" value={to} onChange={(event) => onChange({ from, to: event.target.value })} />
      </label>
    </div>
  );
}

/* ───────────────────────── ExportActions ───────────────────────── */

export function ExportActions({
  rows,
  filename,
  onPrinted,
}: {
  rows: Record<string, unknown>[];
  filename: string;
  onPrinted?: () => void;
}) {
  const disabled = rows.length === 0;
  return (
    <>
      <Button size="sm" variant="outline" disabled={disabled} onClick={() => downloadCsv(rows, filename)}>
        <Download data-icon="inline-start" /> Export CSV
      </Button>
      <Button size="sm" variant="outline" onClick={() => { printPage(); onPrinted?.(); }}>
        <Printer data-icon="inline-start" /> Print
      </Button>
    </>
  );
}

/* ───────────────────────── FilterChips ───────────────────────── */

export function FilterChips({
  options,
  value,
  onChange,
  allLabel = "All",
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  allLabel?: string;
}) {
  const items = useMemo(() => [allLabel, ...options], [allLabel, options]);
  return (
    <div className="flex flex-wrap items-center gap-1">
      {items.map((item) => {
        const active = value === item || (item === allLabel && !value);
        return (
          <button
            key={item}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item === allLabel ? "" : item)}
            className={cn(
              "rounded-full border px-2 py-0.5 text-[10px] transition-colors",
              active ? "border-teal-600 bg-teal-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
            )}
          >
            {active ? <Check className="mr-0.5 inline size-2.5" /> : null}
            {item}
          </button>
        );
      })}
    </div>
  );
}
