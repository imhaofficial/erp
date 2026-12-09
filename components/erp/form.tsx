"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type FieldType = "text" | "number" | "date" | "email" | "tel" | "textarea" | "select" | "checkbox" | "money";

export type FormField = {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
  help?: string;
  section?: string;
  min?: number;
  max?: number;
  step?: number;
  colSpan?: 1 | 2;
  defaultValue?: string | number | boolean;
  disabled?: boolean;
};

export type FormValues = Record<string, string | number | boolean>;

function toValues(fields: FormField[], record?: Record<string, unknown>): FormValues {
  const values: FormValues = {};
  fields.forEach((field) => {
    const raw = record?.[field.key];
    if (field.type === "checkbox") {
      values[field.key] = typeof raw === "boolean" ? raw : Boolean(field.defaultValue ?? false);
    } else if (raw !== undefined && raw !== null) {
      values[field.key] = typeof raw === "number" ? raw : String(raw);
    } else {
      values[field.key] = field.defaultValue ?? "";
    }
  });
  return values;
}

export function useFormState(fields: FormField[], record?: Record<string, unknown>) {
  const [values, setValues] = useState<FormValues>(() => toValues(fields, record));
  const reset = () => setValues(toValues(fields, record));
  const set = (key: string, value: string | number | boolean) =>
    setValues((current) => ({ ...current, [key]: value }));
  return { values, set, setValues, reset };
}

export function FieldControl({
  field,
  value,
  onChange,
  error,
}: {
  field: FormField;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
  error?: string;
}) {
  const id = `field-${field.key}`;
  const baseClass =
    "h-8 w-full rounded-md border border-slate-200 bg-white px-2.5 text-[11.5px] text-slate-700 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 disabled:bg-slate-50";
  return (
    <div className={cn("flex flex-col gap-1", field.colSpan === 2 && "sm:col-span-2")}>
      <label htmlFor={id} className="text-[10.5px] font-semibold text-slate-600">
        {field.label}
        {field.required ? <span className="ml-0.5 text-rose-500">*</span> : null}
      </label>
      {field.type === "select" ? (
        <select
          id={id}
          className={cn(baseClass, "erp-select h-8", error && "border-rose-300")}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
          disabled={field.disabled}
        >
          <option value="">{field.placeholder ?? `Select ${field.label.toLowerCase()}`}</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea
          id={id}
          className={cn(baseClass, "h-20 resize-y py-1.5", error && "border-rose-300")}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
          disabled={field.disabled}
        />
      ) : field.type === "checkbox" ? (
        <label className="flex h-8 items-center gap-2 text-[11px] text-slate-600">
          <input
            id={id}
            type="checkbox"
            className="erp-checkbox"
            checked={Boolean(value)}
            onChange={(event) => onChange(event.target.checked)}
            disabled={field.disabled}
          />
          {field.placeholder ?? "Enabled"}
        </label>
      ) : (
        <div className="relative">
          {field.type === "money" ? (
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
              SAR
            </span>
          ) : null}
          <input
            id={id}
            type={field.type === "money" || field.type === "number" ? "number" : field.type ?? "text"}
            className={cn(baseClass, field.type === "money" && "pl-10", error && "border-rose-300")}
            value={String(value ?? "")}
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
            step={field.step ?? (field.type === "money" ? "0.01" : undefined)}
            onChange={(event) =>
              onChange(field.type === "money" || field.type === "number" ? event.target.value : event.target.value)
            }
            disabled={field.disabled}
          />
        </div>
      )}
      {error ? <span className="text-[10px] font-medium text-rose-600">{error}</span> : null}
      {!error && field.help ? <span className="text-[9.5px] text-slate-400">{field.help}</span> : null}
    </div>
  );
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  initial,
  onSubmit,
  submitLabel = "Save record",
  size = "md",
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fields: FormField[];
  initial?: Record<string, unknown>;
  onSubmit: (values: FormValues) => void | string | null;
  submitLabel?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children?: ReactNode;
}) {
  const [values, setValues] = useState<FormValues>(() => toValues(fields, initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValues(toValues(fields, initial));
      setErrors({});
      setFormError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial]);

  const sections = useMemo(() => {
    const groups = new Map<string, FormField[]>();
    fields.forEach((field) => {
      const key = field.section ?? "Details";
      groups.set(key, [...(groups.get(key) ?? []), field]);
    });
    return [...groups.entries()];
  }, [fields]);

  const widthClass =
    size === "sm"
      ? "sm:max-w-[420px]"
      : size === "lg"
        ? "sm:max-w-[760px]"
        : size === "xl"
          ? "sm:max-w-[940px]"
          : "sm:max-w-[600px]";

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    fields.forEach((field) => {
      if (!field.required) return;
      const value = values[field.key];
      if (value === "" || value === undefined || value === null) {
        nextErrors[field.key] = `${field.label} is required`;
      }
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setFormError("Complete the highlighted required fields before saving.");
      return;
    }
    const message = onSubmit(values);
    if (typeof message === "string") {
      setFormError(message);
      return;
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-h-[92vh] overflow-y-auto", widthClass)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {formError ? (
            <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
              <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
              {formError}
            </div>
          ) : null}
          {sections.map(([section, sectionFields]) => (
            <div key={section} className="flex flex-col gap-2">
              {sections.length > 1 ? (
                <p className="form-section-title mb-0!">{section}</p>
              ) : null}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {sectionFields.map((field) => (
                  <FieldControl
                    key={field.key}
                    field={field}
                    value={values[field.key]}
                    error={errors[field.key]}
                    onChange={(value) => {
                      setValues((current) => ({ ...current, [field.key]: value }));
                      setErrors((current) => {
                        if (!current[field.key]) return current;
                        const next = { ...current };
                        delete next[field.key];
                        return next;
                      });
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
          {children}
          <DialogFooter className="mt-1">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "danger",
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: "danger" | "primary";
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[430px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant={tone === "danger" ? "destructive" : "default"}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3 border-b border-slate-100 pb-2">
        <h3 className="text-[12px] font-semibold text-slate-700">{title}</h3>
        {description ? <p className="mt-0.5 text-[10px] text-slate-400">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
