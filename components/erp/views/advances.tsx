"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, HandCoins, Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatSAR, formatDate, formatMonth, getWorkerName, todayISO, type Advance } from "@/lib/ksa-data";

export function AdvancesView() {
  const store = useErp();
  const advances = store.items("advances");
  const workers = store.items("workers");
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "workerId", label: "Worker", type: "select", required: true, options: workers.map((row) => ({ value: row.id, label: `${getWorkerName(row)} · ${row.code}` })) },
    { key: "date", label: "Request date", type: "date", required: true, defaultValue: todayISO() },
    { key: "requestedAmount", label: "Requested amount", type: "money", required: true },
    { key: "approvedAmount", label: "Approved amount", type: "money" },
    { key: "purpose", label: "Purpose", type: "select", required: true, options: ["Emergency travel", "Family support", "Medical expense", "Personal advance", "School fees"].map((value) => ({ value, label: value })) },
    { key: "installments", label: "Installments", type: "number", min: 1, defaultValue: 3 },
    { key: "installmentAmount", label: "Installment amount", type: "money" },
    { key: "startMonth", label: "Recovery start month", type: "text", placeholder: "2026-12" },
    { key: "status", label: "Status", type: "select", options: ["Pending", "Approved", "Active", "Settled", "Rejected"].map((value) => ({ value, label: value })), defaultValue: "Pending" },
    { key: "approvedBy", label: "Approved by" },
  ];

  const submit = (values: FormValues) => {
    const requested = Number(values.requestedAmount) || 0;
    const approved = Number(values.approvedAmount) || 0;
    if (approved > requested) return "The approved amount cannot exceed the requested amount.";
    const installments = Math.max(1, Number(values.installments) || 1);
    const approvedFinal = approved || requested;
    store.create(
      "advances",
      {
        ...values,
        requestedAmount: requested,
        approvedAmount: approvedFinal,
        installments,
        installmentAmount: Number(values.installmentAmount) || Math.round((approvedFinal / installments) * 100) / 100,
        remainingBalance: values.status === "Rejected" ? 0 : approvedFinal,
        startMonth: String(values.startMonth || "2026-12"),
      },
      { label: String(values.purpose) },
    );
    store.notify(`Advance of ${formatSAR(approvedFinal)} recorded.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Advance>[] = [
    {
      key: "worker",
      header: "Worker",
      sortValue: (row) => getWorkerName(workers.find((w) => w.id === row.workerId)),
      render: (row) => {
        const worker = workers.find((w) => w.id === row.workerId);
        return (
          <Link href={`/workers/${row.workerId}?tab=payroll`} className="block">
            <strong className="block text-[11px] font-medium text-slate-700">{getWorkerName(worker)}</strong>
            <small className="text-[9.5px] text-slate-400">{worker?.code}</small>
          </Link>
        );
      },
    },
    { key: "purpose", header: "Purpose", sortValue: (row) => row.purpose, render: (row) => <span className="text-[10.5px] text-slate-600">{row.purpose}</span> },
    { key: "date", header: "Requested", sortValue: (row) => row.date, render: (row) => <span className="tabular-nums text-[10px]">{formatDate(row.date)}</span> },
    { key: "requested", header: "Requested", align: "right", sortValue: (row) => row.requestedAmount, render: (row) => <span className="tabular-nums">{formatSAR(row.requestedAmount)}</span> },
    { key: "approved", header: "Approved", align: "right", sortValue: (row) => row.approvedAmount, render: (row) => <span className="tabular-nums">{formatSAR(row.approvedAmount)}</span> },
    { key: "installment", header: "Monthly installment", align: "right", render: (row) => <span className="text-[10px] tabular-nums text-slate-600">{formatSAR(row.installmentAmount)} × {row.installments}</span> },
    { key: "balance", header: "Outstanding", align: "right", sortValue: (row) => row.remainingBalance, render: (row) => <span className="font-semibold tabular-nums text-slate-800">{formatSAR(row.remainingBalance)}</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    { key: "start", header: "Recovery from", render: (row) => <span className="text-[10px] text-slate-500">{formatMonth(row.startMonth)}</span> },
  ];

  const outstanding = advances.reduce((sum, row) => sum + row.remainingBalance, 0);

  return (
    <div>
      <PageHeader
        title="Salary advances"
        eyebrow="Workforce"
        description="Worker advance requests with approval, installment schedules and payroll recovery. Approving an advance schedules automatic deduction in the next payroll run."
        breadcrumbs={[{ label: "Workforce" }, { label: "Advances" }]}
        exportRows={advances.map((row) => ({ Worker: getWorkerName(workers.find((w) => w.id === row.workerId)), Requested: row.requestedAmount, Approved: row.approvedAmount, Outstanding: row.remainingBalance, Status: row.status }))}
        exportName="nizam-advances"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Record advance</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Advances issued" value={formatSAR(advances.reduce((sum, row) => sum + row.approvedAmount, 0))} icon={<HandCoins />} sub={`${advances.length} requests`} />
        <StatCard label="Outstanding balance" value={formatSAR(outstanding)} icon={<Wallet />} tone="amber" sub={`${advances.filter((row) => row.remainingBalance > 0).length} active recoveries`} />
        <StatCard label="Awaiting approval" value={advances.filter((row) => row.status === "Pending").length} icon={<Check />} tone="blue" sub="Finance decision required" />
        <StatCard label="Monthly recovery" value={formatSAR(advances.filter((row) => row.status === "Active").reduce((sum, row) => sum + row.installmentAmount, 0))} icon={<Wallet />} tone="green" sub="Deducted in payroll" />
      </StatGrid>

      <DataTable
        rows={advances}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search worker or purpose…"
        searchFields={(row) => `${getWorkerName(workers.find((w) => w.id === row.workerId))} ${row.purpose} ${row.status}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Pending", "Approved", "Active", "Settled", "Rejected"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "purpose", label: "All purposes", options: ["Emergency travel", "Family support", "Medical expense", "Personal advance", "School fees"].map((value) => ({ value, label: value })), match: (row, value) => row.purpose === value },
        ]}
        selectable
        bulkActions={(ids, clear) => (
          <>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => { const row = advances.find((a) => a.id === id); if (row) store.update("advances", id, { status: "Active", approvedAmount: row.approvedAmount || row.requestedAmount, remainingBalance: row.remainingBalance || row.approvedAmount || row.requestedAmount, approvedBy: "Finance Manager" }, { silent: true }); }); store.notify(`${ids.length} advances approved.`); clear(); }}>Approve</Button>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("advances", id, { status: "Rejected", approvedAmount: 0, remainingBalance: 0 }, { silent: true })); store.notify(`${ids.length} advances rejected.`); clear(); }}>Reject</Button>
          </>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "Approve advance", hidden: row.status !== "Pending", onSelect: () => { store.update("advances", row.id, { status: "Active", approvedAmount: row.requestedAmount, remainingBalance: row.requestedAmount, approvedBy: "Finance Manager" }); store.notify("Advance approved and scheduled for recovery."); } },
              { label: "Reject request", hidden: row.status !== "Pending", destructive: true, onSelect: () => { store.update("advances", row.id, { status: "Rejected", approvedAmount: 0, remainingBalance: 0 }); store.notify("Advance rejected."); } },
              { label: "Record installment", hidden: row.remainingBalance <= 0, onSelect: () => { const next = Math.max(0, row.remainingBalance - row.installmentAmount); store.update("advances", row.id, { remainingBalance: next, status: next === 0 ? "Settled" : "Active" }); store.notify(`Installment of ${formatSAR(row.installmentAmount)} recovered.`); } },
              { label: "Settle in full", hidden: row.remainingBalance <= 0, onSelect: () => { store.update("advances", row.id, { remainingBalance: 0, status: "Settled" }); store.notify("Advance settled."); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Record salary advance"
        description="Advances are recovered through payroll installments from the selected month."
        fields={fields}
        submitLabel="Save advance"
        size="md"
        onSubmit={submit}
      />
    </div>
  );
}
