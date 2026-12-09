"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LineItemsEditor, computeTotals, emptyLine } from "@/components/erp/line-items";
import { FieldControl, type FormField, type FormValues } from "@/components/erp/form";
import type { DocumentLine } from "@/lib/uae-data";

export type DocumentFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fields: FormField[];
  initial?: Record<string, unknown>;
  initialItems?: DocumentLine[];
  extra?: React.ReactNode;
  submitLabel: string;
  onSubmit: (values: FormValues, items: DocumentLine[]) => string | null;
  renderTotalsNote?: (total: number) => string;
};

export function DocumentFormDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  initial,
  initialItems,
  extra,
  submitLabel,
  onSubmit,
  renderTotalsNote,
}: DocumentFormProps) {
  const [values, setValues] = useState<FormValues>({});
  const [items, setItems] = useState<DocumentLine[]>(initialItems?.length ? initialItems : [emptyLine()]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const next: FormValues = {};
    fields.forEach((field) => {
      const raw = initial?.[field.key];
      next[field.key] =
        field.type === "checkbox"
          ? typeof raw === "boolean"
            ? raw
            : Boolean(field.defaultValue ?? false)
          : raw !== undefined && raw !== null
            ? (raw as string | number)
            : (field.defaultValue ?? "");
    });
    setValues(next);
    setItems(initialItems?.length ? initialItems.map((line) => ({ ...line })) : [emptyLine()]);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial, initialItems]);

  const totals = computeTotals(items);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const missing = fields.filter((field) => field.required && !values[field.key]);
    if (missing.length) {
      setError(`Complete the required fields: ${missing.map((field) => field.label).join(", ")}.`);
      return;
    }
    if (!items.some((line) => line.description.trim() && line.quantity > 0)) {
      setError("Add at least one line item with a description and quantity.");
      return;
    }
    const message = onSubmit(values, items);
    if (message) {
      setError(message);
      return;
    }
    onOpenChange(false);
  };

  const sections: { name: string; fields: FormField[] }[] = [];
  fields.forEach((field) => {
    const name = field.section ?? "Document details";
    const existing = sections.find((section) => section.name === name);
    if (existing) existing.fields.push(field);
    else sections.push({ name, fields: [field] });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[93vh] overflow-y-auto sm:max-w-[900px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          {error ? <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">{error}</div> : null}
          {sections.map((section) => (
            <div key={section.name} className="flex flex-col gap-2">
              <p className="form-section-title mb-0!">{section.name}</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {section.fields.map((field) => (
                  <FieldControl
                    key={field.key}
                    field={field}
                    value={values[field.key] ?? ""}
                    onChange={(value) => setValues((current) => ({ ...current, [field.key]: value }))}
                  />
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <p className="form-section-title mb-0!">Line items</p>
            <LineItemsEditor items={items} onChange={setItems} />
            {renderTotalsNote ? <p className="text-[9.5px] text-slate-400">{renderTotalsNote(totals.total)}</p> : null}
          </div>
          {extra}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
