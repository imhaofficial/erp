"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, CircleDollarSign, ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatAED, formatDate, type Project } from "@/lib/uae-data";
import { useQueryParam } from "@/components/erp/use-query-param";

export function ProjectsView() {
  const store = useErp();
  const [deepLink] = useQueryParam("client");
  const projects = store.items("projects");
  const clients = store.items("clients");
  const workers = store.items("workers");
  const sites = store.items("sites");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "name", label: "Project name", required: true, colSpan: 2 },
    { key: "clientId", label: "Client", type: "select", required: true, options: clients.map((row) => ({ value: row.id, label: row.name })) },
    { key: "code", label: "Project code", placeholder: "PRJ-26-122" },
    { key: "manager", label: "Project manager", required: true },
    { key: "contractValue", label: "Contract value", type: "money", required: true },
    { key: "budget", label: "Budget", type: "money", required: true },
    { key: "startDate", label: "Start date", type: "date", required: true },
    { key: "endDate", label: "End date", type: "date", required: true },
    { key: "status", label: "Status", type: "select", options: ["Active", "On Hold", "Completed", "Cancelled"].map((value) => ({ value, label: value })), defaultValue: "Active" },
    { key: "progress", label: "Progress %", type: "number", min: 0, step: 1, defaultValue: 0 },
    { key: "description", label: "Description", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    if (String(values.endDate) < String(values.startDate)) return "The project end date cannot be before the start date.";
    const payload = {
      ...values,
      contractValue: Number(values.contractValue) || 0,
      budget: Number(values.budget) || 0,
      progress: Number(values.progress) || 0,
      revenue: editing?.revenue ?? 0,
      actualCost: editing?.actualCost ?? 0,
    };
    if (editing) {
      store.update("projects", editing.id, payload);
      store.notify(`${values.name} updated.`);
      setEditing(null);
      return null;
    }
    store.create("projects", { code: `PRJ-26-${100 + projects.length + 1}`, ...payload }, { label: String(values.name) });
    store.notify(`${values.name} created.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Project>[] = [
    {
      key: "name",
      header: "Project",
      sortValue: (row) => row.name,
      render: (row) => (
        <Link href={`/projects/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.name}</strong>
          <small className="text-[9.5px] text-slate-400">{row.code} · {clients.find((c) => c.id === row.clientId)?.name}</small>
        </Link>
      ),
    },
    { key: "manager", header: "Manager", render: (row) => <span className="text-[10px] text-slate-600">{row.manager}</span> },
    { key: "contract", header: "Contract value", align: "right", sortValue: (row) => row.contractValue, render: (row) => <span className="tabular-nums">{formatAED(row.contractValue)}</span> },
    { key: "revenue", header: "Revenue", align: "right", sortValue: (row) => row.revenue, render: (row) => <span className="tabular-nums text-emerald-700">{formatAED(row.revenue)}</span> },
    { key: "workers", header: "Workers", align: "right", sortValue: (row) => workers.filter((w) => w.projectId === row.id).length, render: (row) => <span className="tabular-nums">{workers.filter((w) => w.projectId === row.id).length}</span> },
    { key: "sites", header: "Sites", align: "right", render: (row) => <span className="tabular-nums">{sites.filter((s) => s.projectId === row.id).length}</span> },
    { key: "dates", header: "Timeline", sortValue: (row) => row.startDate, render: (row) => <span className="whitespace-nowrap text-[10px] tabular-nums text-slate-500">{formatDate(row.startDate)} → {formatDate(row.endDate)}</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Projects"
        eyebrow="Business"
        description="Delivery portfolio with contract values, budgets, assigned workforce and profitability. Financial figures roll up from invoices, expenses and payroll."
        breadcrumbs={[{ label: "Business" }, { label: "Projects" }]}
        exportRows={projects.map((row) => ({ Code: row.code, Name: row.name, Client: clients.find((c) => c.id === row.clientId)?.name, Value: row.contractValue, Status: row.status }))}
        exportName="nizam-projects"
        actions={<Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus data-icon="inline-start" /> Add project</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Projects" value={projects.length} icon={<ClipboardList />} sub={`${projects.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Contract value" value={formatAED(projects.reduce((sum, row) => sum + row.contractValue, 0))} icon={<CircleDollarSign />} tone="blue" sub="Portfolio total" />
        <StatCard label="Recognised revenue" value={formatAED(projects.reduce((sum, row) => sum + row.revenue, 0))} icon={<Activity />} tone="green" sub="From linked invoices" />
        <StatCard label="Average progress" value={`${Math.round(projects.reduce((sum, row) => sum + row.progress, 0) / (projects.length || 1))}%`} icon={<Activity />} tone="amber" sub="Weighted delivery" />
      </StatGrid>

      <DataTable
        rows={projects}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search project, code or manager…"
        searchFields={(row) => `${row.name} ${row.code} ${row.manager} ${clients.find((c) => c.id === row.clientId)?.name}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Active", "On Hold", "Completed", "Cancelled"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "client", label: "All clients", options: clients.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.clientId === value },
        ]}
        initialFilters={deepLink ? { "client": deepLink } : undefined}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "Open project dashboard", href: `/projects/${row.id}` },
              { label: "Edit project", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: "View sites", href: `/sites?project=${row.id}` },
              { label: "Mark completed", hidden: row.status === "Completed", onSelect: () => { store.update("projects", row.id, { status: "Completed", progress: 100 }); store.notify(`${row.name} marked completed.`); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); if (!value) setEditing(null); }}
        title={editing ? `Edit ${editing.name}` : "Add project"}
        fields={fields}
        initial={editing ?? undefined}
        submitLabel={editing ? "Save changes" : "Create project"}
        size="lg"
        onSubmit={submit}
      />
    </div>
  );
}
