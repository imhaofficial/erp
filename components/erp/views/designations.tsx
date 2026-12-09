"use client";

import { useState } from "react";
import { ContactRound, Plus, UsersRound, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatAED, type Designation } from "@/lib/uae-data";

export function DesignationsView() {
  const store = useErp();
  const designations = store.items("designations");
  const workers = store.items("workers");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Designation | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "title", label: "Designation title", required: true },
    { key: "code", label: "Code", placeholder: "DES-018" },
    { key: "department", label: "Department", type: "select", required: true, options: ["Civil Works", "MEP", "Fit-out", "Logistics", "Facilities", "Administration"].map((value) => ({ value, label: value })) },
    { key: "level", label: "Level", type: "select", options: ["Entry", "Skilled", "Technician", "Supervisory", "Professional", "Management"].map((value) => ({ value, label: value })) },
    { key: "minSalary", label: "Minimum salary", type: "money" },
    { key: "maxSalary", label: "Maximum salary", type: "money" },
    { key: "qualification", label: "Required qualification" },
    { key: "status", label: "Status", type: "select", options: [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }], defaultValue: "Active" },
    { key: "skills", label: "Required skills (comma separated)", colSpan: 2, placeholder: "Blockwork, Plastering, Tiling" },
    { key: "description", label: "Job description", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    if (Number(values.maxSalary) < Number(values.minSalary)) {
      return "Maximum salary must be greater than or equal to the minimum salary.";
    }
    const payload = {
      ...values,
      minSalary: Number(values.minSalary) || 0,
      maxSalary: Number(values.maxSalary) || 0,
      skills: String(values.skills ?? "").split(",").map((skill) => skill.trim()).filter(Boolean),
    };
    if (editing) {
      store.update("designations", editing.id, payload);
      store.notify(`${values.title} updated.`);
      setEditing(null);
      return null;
    }
    store.create("designations", { code: `DES-${String(designations.length + 1).padStart(3, "0")}`, ...payload }, { label: String(values.title) });
    store.notify(`${values.title} created.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Designation>[] = [
    {
      key: "title",
      header: "Designation",
      sortValue: (row) => row.title,
      render: (row) => (
        <span>
          <strong className="block text-[11px] font-medium text-slate-700">{row.title}</strong>
          <small className="text-[9.5px] text-slate-400">{row.code} · {row.level}</small>
        </span>
      ),
    },
    { key: "department", header: "Department", sortValue: (row) => row.department, render: (row) => <span className="text-[10.5px] text-slate-600">{row.department}</span> },
    { key: "salary", header: "Salary band", align: "right", sortValue: (row) => row.minSalary, render: (row) => <span className="text-[10px] tabular-nums text-slate-600">{formatAED(row.minSalary)} – {formatAED(row.maxSalary)}</span> },
    { key: "assigned", header: "Assigned workers", align: "right", sortValue: (row) => workers.filter((w) => w.designationId === row.id).length, render: (row) => <span className="font-semibold tabular-nums text-slate-700">{workers.filter((w) => w.designationId === row.id).length}</span> },
    { key: "skills", header: "Required skills", render: (row) => <span className="block max-w-[220px] truncate text-[10px] text-slate-500">{row.skills.join(", ") || "—"}</span> },
    { key: "qualification", header: "Qualification", render: (row) => <span className="text-[10px] text-slate-500">{row.qualification}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Designations"
        eyebrow="Workforce"
        description="Job catalogue used across recruitment, assignment rate cards and payroll components. Salary bands are indicative AED monthly figures."
        breadcrumbs={[{ label: "Workforce" }, { label: "Designations" }]}
        exportRows={designations.map((row) => ({ Code: row.code, Title: row.title, Department: row.department, Min: row.minSalary, Max: row.maxSalary, Status: row.status }))}
        exportName="nizam-designations"
        actions={
          <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}>
            <Plus data-icon="inline-start" /> Add designation
          </Button>
        }
      />

      <StatGrid className="mb-4">
        <StatCard label="Designations" value={designations.length} icon={<ContactRound />} sub={`${designations.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Departments" value={new Set(designations.map((row) => row.department)).size} icon={<UsersRound />} tone="blue" sub="Across the organisation" />
        <StatCard label="Assigned workers" value={workers.filter((w) => w.status === "Active").length} icon={<UsersRound />} tone="green" sub="Mapped to a designation" />
        <StatCard label="Average band mid-point" value={formatAED(Math.round(designations.reduce((sum, row) => sum + (row.minSalary + row.maxSalary) / 2, 0) / (designations.length || 1)))} icon={<WalletCards />} tone="violet" sub="Indicative monthly salary" />
      </StatGrid>

      <DataTable
        rows={designations}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search designation, department or skill…"
        searchFields={(row) => `${row.title} ${row.code} ${row.department} ${row.skills.join(" ")}`}
        filters={[
          { key: "department", label: "All departments", options: [...new Set(designations.map((row) => row.department))].map((value) => ({ value, label: value })), match: (row, value) => row.department === value },
          { key: "status", label: "All statuses", options: [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }], match: (row, value) => row.status === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "Edit designation", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: "View assigned workers", onSelect: () => store.notify(`${workers.filter((w) => w.designationId === row.id).length} workers hold this designation.`) },
              { label: row.status === "Active" ? "Deactivate" : "Activate", onSelect: () => { store.update("designations", row.id, { status: row.status === "Active" ? "Inactive" : "Active" }); store.notify(`${row.title} ${row.status === "Active" ? "deactivated" : "activated"}.`); } },
              { label: "Delete designation", destructive: true, separatorBefore: true, onSelect: () => {
                const assigned = workers.filter((w) => w.designationId === row.id).length;
                if (assigned) { store.notify(`Cannot delete ${row.title}: ${assigned} workers still assigned.`, "error"); return; }
                store.remove("designations", row.id);
                store.notify(`${row.title} deleted.`);
              } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); if (!value) setEditing(null); }}
        title={editing ? `Edit ${editing.title}` : "Add designation"}
        description="Salary bands drive defaults when creating workers and rate cards."
        fields={fields}
        initial={editing ? { ...editing, skills: editing.skills.join(", ") } : undefined}
        submitLabel={editing ? "Save changes" : "Create designation"}
        size="md"
        onSubmit={submit}
      />
    </div>
  );
}
