"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Check, CircleDollarSign, Paperclip, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { Panel } from "@/components/erp/panel";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatAED, formatDate, formatMonth, type Expense } from "@/lib/uae-data";

export function ExpensesView() {
  const store = useErp();
  const expenses = store.items("expenses");
  const projects = store.items("projects");
  const sites = store.items("sites");
  const vendors = store.items("vendors");
  // Quick-create links from the top bar arrive as `?new=1`.
  const [createRequested, setCreateRequested] = useCreateFlag();
  const [open, setOpenState] = useState(false);
  const setOpen = (value: boolean) => {
    if (!value) setCreateRequested(false);
    setOpenState(value);
  };
  useEffect(() => {
    if (createRequested) setOpenState(true);
  }, [createRequested]);
  const [createOpen, setCreateOpen] = useCreateFlag();
  const [attachment, setAttachment] = useState("");

  const fields: FormField[] = [
    { key: "category", label: "Category", type: "select", required: true, options: ["Accommodation", "Fuel & transport", "Site supplies", "Medical", "Travel", "Equipment maintenance", "Utilities", "Professional services"].map((value) => ({ value, label: value })) },
    { key: "date", label: "Expense date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "description", label: "Description", required: true, colSpan: 2 },
    { key: "amount", label: "Amount (excl. VAT)", type: "money", required: true },
    { key: "vat", label: "VAT amount", type: "money" },
    { key: "projectId", label: "Project", type: "select", options: projects.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "siteId", label: "Site", type: "select", options: sites.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "vendorId", label: "Vendor", type: "select", options: vendors.map((row) => ({ value: row.id, label: row.name })) },
    { key: "paymentMethod", label: "Payment method", type: "select", options: ["Bank transfer", "Cash", "Company card", "Cheque"].map((value) => ({ value, label: value })) },
    { key: "paidBy", label: "Paid by", type: "select", options: ["Company", "Site Coordinator"].map((value) => ({ value, label: value })), defaultValue: "Company" },
    { key: "status", label: "Status", type: "select", options: ["Draft", "Pending approval", "Approved", "Rejected", "Reimbursed"].map((value) => ({ value, label: value })), defaultValue: "Pending approval" },
  ];

  const submit = (values: FormValues) => {
    const amount = Number(values.amount) || 0;
    store.create(
      "expenses",
      {
        expenseNo: `EX-26-${835 + expenses.length}`,
        category: values.category,
        date: values.date,
        description: values.description,
        vendorId: values.vendorId ?? "",
        projectId: values.projectId ?? "",
        siteId: values.siteId ?? "",
        amount,
        vat: Number(values.vat) || Math.round(amount * 0.05 * 100) / 100,
        paymentMethod: values.paymentMethod,
        paidBy: values.paidBy,
        attachment,
        status: values.status,
        approvedBy: "",
      },
      { label: String(values.description) },
    );
    store.notify("Expense recorded and routed for approval.");
    setAttachment("");
    setCreateOpen(false);
    return null;
  };

  const setStatus = (ids: string[], status: Expense["status"]) => {
    ids.forEach((id) => store.update("expenses", id, { status, approvedBy: status === "Approved" ? "Finance Manager" : "" }, { silent: true }));
    store.notify(`${ids.length} expenses marked ${status.toLowerCase()}.`);
  };

  const columns: Column<Expense>[] = [
    {
      key: "expense",
      header: "Expense",
      sortValue: (row) => row.expenseNo,
      render: (row) => (
        <Link href={`/expenses/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.description}</strong>
          <small className="text-[9.5px] text-slate-400">{row.expenseNo} · {row.category}</small>
        </Link>
      ),
    },
    { key: "date", header: "Date", sortValue: (row) => row.date, render: (row) => <span className="tabular-nums text-[10px]">{formatDate(row.date)}</span> },
    { key: "project", header: "Project", render: (row) => <span className="block max-w-[150px] truncate text-[10px] text-slate-500">{projects.find((p) => p.id === row.projectId)?.name ?? "—"}</span> },
    { key: "paidBy", header: "Paid by", render: (row) => <span className="text-[10px] text-slate-600">{row.paidBy}</span> },
    { key: "amount", header: "Amount", align: "right", sortValue: (row) => row.amount, render: (row) => <span className="tabular-nums">{formatAED(row.amount)}</span> },
    { key: "vat", header: "VAT", align: "right", render: (row) => <span className="tabular-nums text-slate-500">{formatAED(row.vat)}</span> },
    { key: "attachment", header: "Receipt", render: (row) => row.attachment ? <Paperclip className="mx-auto size-3.5 text-teal-700" /> : <span className="block text-center text-[10px] text-slate-300">—</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
  ];

  const approved = expenses.filter((row) => row.status === "Approved" || row.status === "Reimbursed");
  const monthly = expenses.reduce<Record<string, number>>((acc, row) => {
    const key = row.date.slice(0, 7);
    acc[key] = (acc[key] ?? 0) + row.amount;
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Expenses"
        eyebrow="Finance"
        description="Operational costs with approval workflow, VAT capture, project allocation and receipt attachments. Approved expenses feed project profitability."
        breadcrumbs={[{ label: "Finance" }, { label: "Expenses" }]}
        exportRows={expenses.map((row) => ({ Expense: row.expenseNo, Category: row.category, Date: row.date, Amount: row.amount, VAT: row.vat, Status: row.status }))}
        exportName="nizam-expenses"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Add expense</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Expenses recorded" value={formatAED(expenses.reduce((sum, row) => sum + row.amount, 0))} icon={<CircleDollarSign />} sub={`${expenses.length} vouchers`} />
        <StatCard label="Approved" value={formatAED(approved.reduce((sum, row) => sum + row.amount, 0))} icon={<Check />} tone="green" sub={`${approved.length} approved`} />
        <StatCard label="Pending approval" value={expenses.filter((row) => row.status === "Pending approval").length} icon={<CircleDollarSign />} tone="amber" sub="Awaiting finance review" />
        <StatCard label="Recoverable VAT" value={formatAED(approved.reduce((sum, row) => sum + row.vat, 0))} icon={<CircleDollarSign />} tone="violet" sub="Input tax on receipts" />
      </StatGrid>

      <Panel title="Monthly expense summary" className="mb-4">
        <div className="flex flex-wrap gap-3">
          {Object.entries(monthly).sort().map(([month, value]) => {
            const max = Math.max(...Object.values(monthly));
            return (
              <div key={month} className="min-w-[120px] flex-1">
                <div className="flex items-center justify-between text-[10px] text-slate-500"><span>{formatMonth(month)}</span><strong className="tabular-nums">{formatAED(value)}</strong></div>
                <span className="mt-1 block h-1.5 w-full overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-teal-600" style={{ width: `${Math.round((value / max) * 100)}%` }} /></span>
              </div>
            );
          })}
        </div>
      </Panel>

      <DataTable
        rows={expenses}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search description, category or project…"
        searchFields={(row) => `${row.expenseNo} ${row.description} ${row.category} ${projects.find((p) => p.id === row.projectId)?.name}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Pending approval", "Approved", "Rejected", "Reimbursed"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "category", label: "All categories", options: [...new Set(expenses.map((row) => row.category))].map((value) => ({ value, label: value })), match: (row, value) => row.category === value },
          { key: "project", label: "All projects", options: projects.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.projectId === value },
        ]}
        selectable
        bulkActions={(ids, clear) => (
          <>
            <Button size="xs" variant="outline" onClick={() => { setStatus(ids, "Approved"); clear(); }}>Approve</Button>
            <Button size="xs" variant="outline" onClick={() => { setStatus(ids, "Rejected"); clear(); }}>Reject</Button>
          </>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View voucher", href: `/expenses/${row.id}` },
              { label: "Approve", hidden: row.status === "Approved", onSelect: () => setStatus([row.id], "Approved") },
              { label: "Reject", hidden: row.status === "Rejected", onSelect: () => setStatus([row.id], "Rejected") },
              { label: "Mark reimbursed", hidden: row.paidBy !== "Site Coordinator", onSelect: () => setStatus([row.id], "Reimbursed") },
              { label: "Delete expense", destructive: true, separatorBefore: true, onSelect: () => { store.remove("expenses", row.id); store.notify(`${row.expenseNo} deleted.`); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Record expense"
        description="Attach a receipt to keep the voucher complete. Files stay in this browser session."
        fields={fields}
        submitLabel="Submit expense"
        size="md"
        onSubmit={submit}
      >
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed border-slate-300 px-3 py-2">
          <Paperclip className="size-3.5 text-slate-400" />
          <input
            id="expense-attachment"
            type="file"
            className="sr-only"
            onChange={(event) => setAttachment(event.target.files?.[0]?.name ?? "")}
          />
          <button type="button" className="text-[10.5px] text-teal-700 hover:underline" onClick={() => document.getElementById("expense-attachment")?.click()}>
            {attachment || "Attach receipt"}
          </button>
          {attachment ? <span className="text-[9.5px] text-slate-400">selected</span> : null}
        </div>
      </FormDialog>
    </div>
  );
}
