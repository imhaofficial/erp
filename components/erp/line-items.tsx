"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney, type DocumentLine } from "@/lib/ksa-data";

export function emptyLine(vatRate = 5): DocumentLine {
  return {
    id: `line-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    description: "",
    quantity: 1,
    rate: 0,
    unit: "unit",
    discount: 0,
    vatRate,
  };
}

export function computeTotals(items: DocumentLine[]) {
  const subtotal = items.reduce(
    (sum, line) => sum + line.quantity * line.rate * (1 - (line.discount || 0) / 100),
    0,
  );
  const vat = items.reduce(
    (sum, line) =>
      sum + line.quantity * line.rate * (1 - (line.discount || 0) / 100) * (line.vatRate / 100),
    0,
  );
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    vat: Math.round(vat * 100) / 100,
    total: Math.round((subtotal + vat) * 100) / 100,
  };
}

export function LineItemsEditor({
  items,
  onChange,
  vatRate = 5,
}: {
  items: DocumentLine[];
  onChange: (items: DocumentLine[]) => void;
  vatRate?: number;
}) {
  const totals = computeTotals(items);
  const updateLine = (id: string, values: Partial<DocumentLine>) =>
    onChange(items.map((line) => (line.id === id ? { ...line, ...values } : line)));

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="w-full min-w-[640px] text-[11px]">
          <thead className="bg-slate-50 text-[9px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-2 py-1.5 text-left">Description</th>
              <th className="w-16 px-2 py-1.5 text-right">Qty</th>
              <th className="w-20 px-2 py-1.5 text-left">Unit</th>
              <th className="w-24 px-2 py-1.5 text-right">Rate</th>
              <th className="w-16 px-2 py-1.5 text-right">Disc %</th>
              <th className="w-16 px-2 py-1.5 text-right">VAT %</th>
              <th className="w-24 px-2 py-1.5 text-right">Amount</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {items.map((line) => {
              const net = line.quantity * line.rate * (1 - (line.discount || 0) / 100);
              const amount = net * (1 + line.vatRate / 100);
              const inputClass =
                "h-7 w-full rounded border border-slate-200 bg-white px-1.5 text-[10.5px] outline-none focus:border-teal-600";
              return (
                <tr key={line.id} className="border-t border-slate-100">
                  <td className="px-2 py-1">
                    <input
                      className={inputClass}
                      value={line.description}
                      placeholder="Line description"
                      onChange={(event) => updateLine(line.id, { description: event.target.value })}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      min={0}
                      className={`${inputClass} text-right`}
                      value={line.quantity}
                      onChange={(event) => updateLine(line.id, { quantity: Number(event.target.value) })}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      className={inputClass}
                      value={line.unit}
                      onChange={(event) => updateLine(line.id, { unit: event.target.value })}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      className={`${inputClass} text-right`}
                      value={line.rate}
                      onChange={(event) => updateLine(line.id, { rate: Number(event.target.value) })}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className={`${inputClass} text-right`}
                      value={line.discount}
                      onChange={(event) => updateLine(line.id, { discount: Number(event.target.value) })}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className={`${inputClass} text-right`}
                      value={line.vatRate}
                      onChange={(event) => updateLine(line.id, { vatRate: Number(event.target.value) })}
                    />
                  </td>
                  <td className="px-2 py-1 text-right font-medium tabular-nums text-slate-700">{formatMoney(amount)}</td>
                  <td className="px-1 py-1">
                    <button
                      type="button"
                      aria-label="Remove line"
                      className="grid size-6 place-items-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => onChange(items.filter((row) => row.id !== line.id))}
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, emptyLine(vatRate)])}
        >
          <Plus data-icon="inline-start" /> Add line
        </Button>
        <div className="min-w-[210px] rounded-md border border-slate-200 bg-slate-50/60 p-2 text-[11px]">
          <div className="flex justify-between py-0.5 text-slate-500">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatMoney(totals.subtotal)}</span>
          </div>
          <div className="flex justify-between py-0.5 text-slate-500">
            <span>VAT</span>
            <span className="tabular-nums">{formatMoney(totals.vat)}</span>
          </div>
          <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 text-[12px] font-semibold text-slate-800">
            <span>Total SAR</span>
            <span className="tabular-nums">{formatMoney(totals.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LineItemsTable({ items }: { items: DocumentLine[] }) {
  const totals = computeTotals(items);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-[11px]">
        <thead className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-500">
          <tr>
            <th className="py-1.5 text-left">Description</th>
            <th className="py-1.5 text-right">Qty</th>
            <th className="py-1.5 text-right">Rate</th>
            <th className="py-1.5 text-right">VAT</th>
            <th className="py-1.5 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((line) => {
            const net = line.quantity * line.rate * (1 - (line.discount || 0) / 100);
            return (
              <tr key={line.id} className="border-b border-slate-100">
                <td className="py-1.5 pr-2 text-slate-700">{line.description}</td>
                <td className="py-1.5 text-right tabular-nums text-slate-600">
                  {line.quantity} {line.unit}
                </td>
                <td className="py-1.5 text-right tabular-nums text-slate-600">{formatMoney(line.rate)}</td>
                <td className="py-1.5 text-right tabular-nums text-slate-500">{line.vatRate}%</td>
                <td className="py-1.5 text-right font-medium tabular-nums text-slate-800">
                  {formatMoney(net * (1 + line.vatRate / 100))}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot className="text-[11px]">
          <tr>
            <td colSpan={4} className="pt-2 text-right text-slate-500">Subtotal</td>
            <td className="pt-2 text-right tabular-nums text-slate-700">{formatMoney(totals.subtotal)}</td>
          </tr>
          <tr>
            <td colSpan={4} className="text-right text-slate-500">VAT</td>
            <td className="text-right tabular-nums text-slate-700">{formatMoney(totals.vat)}</td>
          </tr>
          <tr>
            <td colSpan={4} className="pt-1 text-right text-[12px] font-semibold text-slate-800">Total</td>
            <td className="pt-1 text-right text-[12px] font-semibold tabular-nums text-slate-900">SAR {formatMoney(totals.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
