"use client";

import { useErp } from "@/lib/store";
import { LineItemsTable } from "@/components/erp/line-items";
import { formatDate, type DocumentLine } from "@/lib/uae-data";

export type PreviewParty = {
  name: string;
  address?: string;
  trn?: string;
  phone?: string;
  email?: string;
};

export function DocumentPreview({
  kind,
  number,
  date,
  secondaryDateLabel,
  secondaryDate,
  status,
  client,
  meta,
  items,
  notes,
  footerNote,
}: {
  kind: string;
  number: string;
  date: string;
  secondaryDateLabel?: string;
  secondaryDate?: string;
  status?: string;
  client: PreviewParty;
  meta?: { label: string; value: string }[];
  items: DocumentLine[];
  notes?: string;
  footerNote?: string;
}) {
  const store = useErp();
  const company = store.company;
  return (
    <div className="document-preview rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="grid size-10 place-items-center rounded-md bg-teal-700 text-[15px] font-bold text-white">{company.logoInitials}</span>
          <div>
            <strong className="block text-[13px] text-slate-800">{company.legalName}</strong>
            <span className="block max-w-[280px] text-[9px] leading-relaxed text-slate-500">{company.address}, {company.emirate}, United Arab Emirates</span>
            <span className="text-[9px] text-slate-500">TRN {company.trn} · {company.phone} · {company.email}</span>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-block rounded bg-teal-50 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-teal-700">{kind}</span>
          <strong className="mt-1 block text-[13px] tabular-nums text-slate-800">{number}</strong>
          <span className="block text-[9.5px] text-slate-500">Date {formatDate(date)}</span>
          {secondaryDate ? <span className="block text-[9.5px] text-slate-500">{secondaryDateLabel}: {formatDate(secondaryDate)}</span> : null}
          {status ? <span className="mt-1 inline-block rounded border border-slate-200 px-1.5 text-[9px] text-slate-600">{status}</span> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 py-3 sm:grid-cols-2">
        <div>
          <p className="text-[8.5px] uppercase tracking-wide text-slate-400">Bill to</p>
          <strong className="block text-[11px] text-slate-700">{client.name}</strong>
          {client.address ? <span className="block max-w-[280px] text-[9.5px] leading-relaxed text-slate-500">{client.address}</span> : null}
          {client.trn ? <span className="block text-[9.5px] text-slate-500">TRN {client.trn}</span> : null}
          {client.phone ? <span className="block text-[9.5px] text-slate-500">{client.phone}</span> : null}
          {client.email ? <span className="block text-[9.5px] text-slate-500">{client.email}</span> : null}
        </div>
        {meta?.length ? (
          <div className="grid grid-cols-2 gap-1.5">
            {meta.map((row) => (
              <div key={row.label}>
                <span className="block text-[8.5px] uppercase tracking-wide text-slate-400">{row.label}</span>
                <span className="block text-[10px] text-slate-600">{row.value}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <LineItemsTable items={items} />

      {notes ? (
        <div className="mt-3 border-t border-slate-200 pt-2">
          <p className="text-[8.5px] uppercase tracking-wide text-slate-400">Notes & terms</p>
          <p className="text-[9.5px] leading-relaxed text-slate-500">{notes}</p>
        </div>
      ) : null}
      <div className="mt-3 flex items-end justify-between gap-4 border-t border-slate-200 pt-3">
        <p className="max-w-[60%] text-[8.5px] leading-relaxed text-slate-400">
          {footerNote ?? "This is a prototype document generated from fictional data. VAT is presented at 5% for illustration and no e-invoicing transmission occurs."}
        </p>
        <div className="text-right">
          <span className="block text-[8.5px] text-slate-400">For {company.tradeName}</span>
          <span className="mt-4 block border-t border-dashed border-slate-300 pt-1 text-[9px] text-slate-500">Authorised signatory</span>
        </div>
      </div>
    </div>
  );
}
