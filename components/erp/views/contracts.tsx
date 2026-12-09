"use client";

import { useState } from "react";
import Link from "next/link";
import { FileCheck2, FileClock, Plus, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { daysUntil, formatAED, formatDate, type Contract } from "@/lib/uae-data";

export function ContractsView() {
  const store = useErp();
  const contracts = store.items("contracts");
  const clients = store.items("clients");
  const projects = store.items("projects");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Contract | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "title", label: "Contract title", required: true, colSpan: 2 },
    { key: "contractNo", label: "Contract number", placeholder: "CTR-26-330" },
    { key: "clientId", label: "Client", type: "select", required: true, options: clients.map((row) => ({ value: row.id, label: row.name })) },
    { key: "projectId", label: "Project", type: "select", required: true, options: projects.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "value", label: "Contract value", type: "money", required: true },
    { key: "startDate", label: "Start date", type: "date", required: true },
    { key: "endDate", label: "End date", type: "date", required: true },
    { key: "paymentTerms", label: "Payment terms", type: "select", options: ["30 days from certification", "45 days from certification", "60 days from certification"].map((value) => ({ value, label: value })) },
    { key: "retention", label: "Retention %", type: "number", min: 0, max: 100, step: 0.5, defaultValue: 5 },
    { key: "status", label: "Status", type: "select", options: ["Active", "Expiring soon", "Expired", "Renewed", "Terminated"].map((value) => ({ value, label: value })), defaultValue: "Active" },
    { key: "scope", label: "Scope of work", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    if (String(values.endDate) < String(values.startDate)) return "The contract end date cannot be before the start date.";
    const payload = {
      ...values,
      value: Number(values.value) || 0,
      retention: Number(values.retention) || 0,
      contractNo: String(values.contractNo || editing?.contractNo || `CTR-26-${301 + contracts.length}`),
    };
    if (editing) {
      store.update("contracts", editing.id, payload);
      store.notify(`${values.contractNo} updated.`);
      setEditing(null);
      return null;
    }
    store.create(
      "contracts",
      {
        milestones: [
          { id: `ms-${Date.now()}-1`, name: "Mobilisation", dueDate: String(values.startDate), amount: Math.round((Number(values.value) || 0) * 0.15), status: "Pending" },
          { id: `ms-${Date.now()}-2`, name: "Handover", dueDate: String(values.endDate), amount: Math.round((Number(values.value) || 0) * 0.25), status: "Pending" },
        ],
        documents: [],
        ...payload,
      },
      { label: String(values.contractNo) },
    );
    store.notify("Contract created.");
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Contract>[] = [
    {
      key: "contractNo",
      header: "Contract",
      sortValue: (row) => row.contractNo,
      render: (row) => (
        <Link href={`/contracts/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.contractNo}</strong>
          <small className="block max-w-[220px] truncate text-[9.5px] text-slate-400">{row.title}</small>
        </Link>
      ),
    },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[170px] truncate text-[10px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name ?? "—"}</span> },
    { key: "value", header: "Value", align: "right", sortValue: (row) => row.value, render: (row) => <span className="tabular-nums">{formatAED(row.value)}</span> },
    { key: "retention", header: "Retention", align: "right", render: (row) => <span className="tabular-nums text-[10px]">{row.retention}%</span> },
    { key: "dates", header: "Period", sortValue: (row) => row.endDate, render: (row) => <span className="whitespace-nowrap text-[10px] tabular-nums text-slate-500">{formatDate(row.startDate)} → {formatDate(row.endDate)}</span> },
    { key: "expiry", header: "Days to expiry", align: "right", sortValue: (row) => daysUntil(row.endDate), render: (row) => { const days = daysUntil(row.endDate); return <span className={`tabular-nums text-[10px] ${days < 30 ? "font-semibold text-rose-600" : "text-slate-500"}`}>{days}</span>; } },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
  ];

  const expiring = contracts.filter((row) => daysUntil(row.endDate) <= 60);

  return (
    <div>
      <PageHeader
        title="Contracts"
        eyebrow="Business"
        description="Commercial agreements with milestone billing, retention and automatic expiry tracking. Renewal reminders appear in the notification centre."
        breadcrumbs={[{ label: "Business" }, { label: "Contracts" }]}
        exportRows={contracts.map((row) => ({ Contract: row.contractNo, Client: clients.find((c) => c.id === row.clientId)?.name, Value: row.value, End: row.endDate, Status: row.status }))}
        exportName="nizam-contracts"
        actions={<Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus data-icon="inline-start" /> Add contract</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Contracts" value={contracts.length} icon={<FileCheck2 />} sub={`${contracts.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Total value" value={formatAED(contracts.reduce((sum, row) => sum + row.value, 0))} icon={<FileCheck2 />} tone="blue" sub="Contract portfolio" />
        <StatCard label="Expiring ≤ 60 days" value={expiring.length} icon={<FileClock />} tone="amber" sub="Renewal required" />
        <StatCard label="Retention held" value={formatAED(contracts.reduce((sum, row) => sum + row.value * (row.retention / 100), 0))} icon={<Percent />} tone="violet" sub="Client-retained amounts" />
      </StatGrid>

      <DataTable
        rows={contracts}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search contract number, client or title…"
        searchFields={(row) => `${row.contractNo} ${row.title} ${clients.find((c) => c.id === row.clientId)?.name} ${row.status}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Active", "Expiring soon", "Expired", "Renewed", "Terminated"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "client", label: "All clients", options: clients.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.clientId === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View contract", href: `/contracts/${row.id}` },
              { label: "Edit contract", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: "Mark renewed", onSelect: () => { store.update("contracts", row.id, { status: "Renewed" }); store.notify(`${row.contractNo} marked renewed.`); } },
              { label: "Terminate", destructive: true, separatorBefore: true, onSelect: () => { store.update("contracts", row.id, { status: "Terminated" }); store.notify(`${row.contractNo} terminated.`); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); if (!value) setEditing(null); }}
        title={editing ? `Edit ${editing.contractNo}` : "Add contract"}
        fields={fields}
        initial={editing ?? undefined}
        submitLabel={editing ? "Save changes" : "Create contract"}
        size="lg"
        onSubmit={submit}
      />
    </div>
  );
}
