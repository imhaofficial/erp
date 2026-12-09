"use client";

import { useState } from "react";
import { Coins, MinusCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatAED, formatDate, type PayrollComponent } from "@/lib/uae-data";

export function AllowancesDeductionsView() {
  const store = useErp();
  const components = store.items("payrollComponents");
  const designations = store.items("designations");
  const projects = store.items("projects");
  const workers = store.items("workers");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PayrollComponent | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "name", label: "Component name", required: true },
    { key: "type", label: "Type", type: "select", required: true, options: [{ value: "Allowance", label: "Allowance" }, { value: "Deduction", label: "Deduction" }], defaultValue: "Allowance" },
    { key: "category", label: "Category", required: true, options: ["Housing", "Transport", "Food", "Site", "Shift", "Performance", "Attendance", "Advance", "Accommodation", "Other"].map((value) => ({ value, label: value })) },
    { key: "basis", label: "Calculation basis", type: "select", options: [{ value: "Fixed", label: "Fixed AED amount" }, { value: "Percentage of basic", label: "Percentage of basic" }], defaultValue: "Fixed" },
    { key: "amount", label: "Amount / percentage", type: "number", step: 0.5, required: true },
    { key: "scope", label: "Applies to", type: "select", options: ["All workers", "Designation", "Worker", "Project"].map((value) => ({ value, label: value })), defaultValue: "All workers" },
    { key: "scopeRef", label: "Scope reference", type: "select", options: [...designations.map((row) => ({ value: row.id, label: `Designation · ${row.title}` })), ...projects.map((row) => ({ value: row.id, label: `Project · ${row.name}` })), ...workers.map((row) => ({ value: row.id, label: `Worker · ${row.code}` }))], help: "Optional for 'All workers'." },
    { key: "recurring", label: "Recurring monthly", type: "checkbox", placeholder: "Recurring" },
    { key: "effectiveFrom", label: "Effective from", type: "date", required: true },
    { key: "effectiveTo", label: "Effective to", type: "date" },
    { key: "status", label: "Status", type: "select", options: [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }], defaultValue: "Active" },
  ];

  const scopeLabel = (row: PayrollComponent) => {
    if (row.scope === "Designation") return designations.find((d) => d.id === row.scopeRef)?.title ?? "Designation";
    if (row.scope === "Project") return projects.find((p) => p.id === row.scopeRef)?.name ?? "Project";
    if (row.scope === "Worker") return workers.find((w) => w.id === row.scopeRef)?.code ?? "Worker";
    return "All workers";
  };

  const submit = (values: FormValues) => {
    const payload = {
      ...values,
      amount: Number(values.amount) || 0,
      recurring: Boolean(values.recurring),
    };
    if (editing) {
      store.update("payrollComponents", editing.id, payload);
      store.notify(`${values.name} updated.`);
      setEditing(null);
      return null;
    }
    store.create("payrollComponents", payload, { label: String(values.name) });
    store.notify(`${values.name} added to payroll components.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<PayrollComponent>[] = [
    {
      key: "name",
      header: "Component",
      sortValue: (row) => row.name,
      render: (row) => (
        <span>
          <strong className="block text-[11px] font-medium text-slate-700">{row.name}</strong>
          <small className="text-[9.5px] text-slate-400">{row.category} · {row.basis}</small>
        </span>
      ),
    },
    { key: "type", header: "Type", render: (row) => <StatusBadge status={row.type} /> },
    { key: "amount", header: "Amount", align: "right", sortValue: (row) => row.amount, render: (row) => <span className="tabular-nums">{row.basis === "Percentage of basic" ? `${row.amount}%` : formatAED(row.amount)}</span> },
    { key: "scope", header: "Applies to", render: (row) => <span className="text-[10px] text-slate-600">{scopeLabel(row)}</span> },
    { key: "recurring", header: "Frequency", render: (row) => <span className="text-[10px] text-slate-600">{row.recurring ? "Recurring" : "One-time"}</span> },
    { key: "from", header: "Effective", sortValue: (row) => row.effectiveFrom, render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{formatDate(row.effectiveFrom)} → {formatDate(row.effectiveTo)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  const allowances = components.filter((row) => row.type === "Allowance");
  const deductions = components.filter((row) => row.type === "Deduction");

  return (
    <div>
      <PageHeader
        title="Allowances & deductions"
        eyebrow="Workforce"
        description="Payroll components applied during generation. Fixed and percentage-of-basic components can target all workers, a designation, a project or an individual worker."
        breadcrumbs={[{ label: "Workforce" }, { label: "Allowances & deductions" }]}
        exportRows={components.map((row) => ({ Name: row.name, Type: row.type, Category: row.category, Amount: row.amount, Basis: row.basis, Scope: scopeLabel(row), Status: row.status }))}
        exportName="nizam-payroll-components"
        actions={<Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus data-icon="inline-start" /> Add component</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Components configured" value={components.length} icon={<Coins />} sub={`${components.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Allowance types" value={allowances.length} icon={<Plus />} tone="green" sub="Housing, transport, food, site, shift" />
        <StatCard label="Deduction types" value={deductions.length} icon={<MinusCircle />} tone="rose" sub="Attendance, advance, accommodation" />
        <StatCard label="Recurring components" value={components.filter((row) => row.recurring).length} icon={<Coins />} tone="blue" sub="Applied every payroll run" />
      </StatGrid>

      <DataTable
        rows={components}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search component, category or scope…"
        searchFields={(row) => `${row.name} ${row.category} ${scopeLabel(row)}`}
        filters={[
          { key: "type", label: "All types", options: [{ value: "Allowance", label: "Allowance" }, { value: "Deduction", label: "Deduction" }], match: (row, value) => row.type === value },
          { key: "status", label: "All statuses", options: [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }], match: (row, value) => row.status === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "Edit component", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: row.status === "Active" ? "Deactivate" : "Activate", onSelect: () => { store.update("payrollComponents", row.id, { status: row.status === "Active" ? "Inactive" : "Active" }); store.notify(`${row.name} ${row.status === "Active" ? "deactivated" : "activated"}.`); } },
              { label: "Delete component", destructive: true, separatorBefore: true, onSelect: () => { store.remove("payrollComponents", row.id); store.notify(`${row.name} deleted.`); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); if (!value) setEditing(null); }}
        title={editing ? `Edit ${editing.name}` : "Add payroll component"}
        description="Components feed the payroll generation logic for the selected entity."
        fields={fields}
        initial={editing ?? undefined}
        submitLabel={editing ? "Save changes" : "Add component"}
        size="md"
        onSubmit={submit}
      />
    </div>
  );
}
