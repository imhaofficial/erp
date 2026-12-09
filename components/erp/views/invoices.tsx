"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Banknote, CircleAlert, Plus, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { DocumentFormDialog } from "@/components/erp/document-form";
import type { FormField, FormValues } from "@/components/erp/form";
import { computeTotals, emptyLine } from "@/components/erp/line-items";
import { useErp } from "@/lib/store";
import { useCreateFlag, useQueryParam } from "@/components/erp/use-query-param";
import { invoiceBalance } from "@/lib/metrics";
import { daysUntil, formatSAR, formatDate, type Invoice } from "@/lib/ksa-data";

export function InvoicesView() {
  const store = useErp();
  const invoices = store.items("invoices");
  const clients = store.items("clients");
  const projects = store.items("projects");
  const orders = store.items("purchaseOrders");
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
  const [clientParam] = useQueryParam("client");

  const fields: FormField[] = [
    { key: "clientId", label: "Client", type: "select", required: true, options: clients.map((row) => ({ value: row.id, label: row.name })) },
    { key: "projectId", label: "Project", type: "select", options: projects.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "poId", label: "Purchase order", type: "select", options: orders.map((row) => ({ value: row.id, label: row.poNo })) },
    { key: "date", label: "Invoice date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "dueDate", label: "Due date", type: "date", required: true, defaultValue: "2027-01-08" },
    { key: "paymentTerms", label: "Payment terms", type: "select", options: ["30 days", "45 days", "60 days"].map((value) => ({ value, label: value })), defaultValue: "30 days" },
    { key: "status", label: "Status", type: "select", options: ["Draft", "Sent", "Partially paid", "Paid", "Overdue", "Void"].map((value) => ({ value, label: value })), defaultValue: "Sent" },
    { key: "notes", label: "Notes", type: "textarea", colSpan: 2, defaultValue: "Payment by bank transfer quoting the invoice number." },
  ];

  const submit = (values: FormValues, items: Parameters<typeof computeTotals>[0]) => {
    const totals = computeTotals(items);
    const po = orders.find((row) => row.id === values.poId);
    if (po && po.total - po.invoiced < totals.total) {
      return `This invoice exceeds the available value on ${po.poNo} (SAR ${(po.total - po.invoiced).toLocaleString("en-SA")}). Reduce the invoice or select another order.`;
    }
    store.create(
      "invoices",
      {
        invoiceNo: `INV-26-${1033 + invoices.length}`,
        clientId: values.clientId,
        projectId: values.projectId ?? "",
        poId: values.poId ?? "",
        date: values.date,
        dueDate: values.dueDate,
        items,
        subtotal: totals.subtotal,
        discount: 0,
        vat: totals.vat,
        total: totals.total,
        paid: 0,
        credited: 0,
        paymentTerms: values.paymentTerms,
        status: values.status,
        notes: values.notes,
      },
      { label: String(values.clientId) },
    );
    if (po) {
      store.update("purchaseOrders", po.id, { invoiced: po.invoiced + totals.total }, { silent: true });
    }
    store.notify("Tax invoice created.");
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Invoice>[] = [
    {
      key: "invoice",
      header: "Invoice",
      sortValue: (row) => row.invoiceNo,
      render: (row) => (
        <Link href={`/invoices/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.invoiceNo}</strong>
          <small className="text-[9.5px] text-slate-400">{formatDate(row.date)} · due {formatDate(row.dueDate)}</small>
        </Link>
      ),
    },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[190px] truncate text-[10.5px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name ?? "—"}</span> },
    { key: "total", header: "Total", align: "right", sortValue: (row) => row.total, render: (row) => <span className="tabular-nums">{formatSAR(row.total)}</span> },
    { key: "paid", header: "Paid", align: "right", sortValue: (row) => row.paid, render: (row) => <span className="tabular-nums text-emerald-700">{formatSAR(row.paid)}</span> },
    { key: "balance", header: "Balance", align: "right", sortValue: (row) => invoiceBalance(row), render: (row) => <span className="font-semibold tabular-nums text-slate-800">{formatSAR(invoiceBalance(row))}</span> },
    {
      key: "ageing",
      header: "Due in",
      align: "right",
      sortValue: (row) => daysUntil(row.dueDate),
      render: (row) => {
        const days = daysUntil(row.dueDate);
        return <span className={`tabular-nums text-[10px] ${days < 0 && invoiceBalance(row) > 0 ? "font-semibold text-rose-600" : "text-slate-500"}`}>{days < 0 ? `${Math.abs(days)}d overdue` : `${days}d`}</span>;
      },
    },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
  ];

  const outstanding = invoices.reduce((sum, row) => sum + invoiceBalance(row), 0);
  const overdue = invoices.filter((row) => invoiceBalance(row) > 0 && daysUntil(row.dueDate) < 0);

  return (
    <div>
      <PageHeader
        title="Tax invoices"
        eyebrow="Sales & operations"
        description="VAT invoices with 15% standard rate, payment tracking and ageing. Creating an invoice updates the invoiced value on any linked client purchase order."
        breadcrumbs={[{ label: "Sales & operations" }, { label: "Invoices" }]}
        exportRows={invoices.map((row) => ({ Invoice: row.invoiceNo, Client: clients.find((c) => c.id === row.clientId)?.name, Total: row.total, Paid: row.paid, Balance: invoiceBalance(row), Status: row.status }))}
        exportName="nizam-invoices"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Create invoice</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Invoiced total" value={formatSAR(invoices.reduce((sum, row) => sum + row.total, 0))} icon={<Receipt />} sub={`${invoices.length} invoices`} />
        <StatCard label="Collected" value={formatSAR(invoices.reduce((sum, row) => sum + row.paid, 0))} icon={<Banknote />} tone="green" sub={`${invoices.filter((row) => row.status === "Paid").length} paid in full`} />
        <StatCard label="Outstanding" value={formatSAR(outstanding)} icon={<CircleAlert />} tone="amber" sub={`${invoices.filter((row) => invoiceBalance(row) > 0).length} open balances`} />
        <StatCard label="Overdue" value={formatSAR(overdue.reduce((sum, row) => sum + invoiceBalance(row), 0))} icon={<CircleAlert />} tone="rose" sub={`${overdue.length} invoices past due`} />
      </StatGrid>

      <DataTable
        rows={invoices}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search invoice number or client…"
        searchFields={(row) => `${row.invoiceNo} ${clients.find((c) => c.id === row.clientId)?.name} ${projects.find((p) => p.id === row.projectId)?.name}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Sent", "Partially paid", "Paid", "Overdue", "Void"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "client", label: "All clients", options: clients.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.clientId === value },
          { key: "aging", label: "Ageing", options: [{ value: "current", label: "Not yet due" }, { value: "overdue", label: "Overdue" }, { value: "open", label: "Open balance" }], match: (row, value) => value === "current" ? daysUntil(row.dueDate) >= 0 && invoiceBalance(row) > 0 : value === "overdue" ? daysUntil(row.dueDate) < 0 && invoiceBalance(row) > 0 : invoiceBalance(row) > 0 },
        ]}
        selectable
        bulkActions={(ids, clear) => (
          <>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("invoices", id, { status: "Sent" }, { silent: true })); store.notify(`${ids.length} invoices marked sent.`); clear(); }}>Mark sent</Button>
            <Button size="xs" variant="outline" onClick={() => { store.notify(`${ids.length} invoices queued for print.`); clear(); }}>Print</Button>
          </>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View invoice", href: `/invoices/${row.id}` },
              { label: "Record payment", onSelect: () => store.notify("Open the Receipts module to allocate a payment against this invoice.") },
              { label: "Mark as sent", hidden: row.status !== "Draft", onSelect: () => { store.update("invoices", row.id, { status: "Sent" }); store.notify(`${row.invoiceNo} sent.`); } },
              { label: "Mark paid in full", hidden: invoiceBalance(row) <= 0, onSelect: () => { store.update("invoices", row.id, { paid: row.total - row.credited, status: "Paid" }); store.notify(`${row.invoiceNo} marked paid.`); } },
              { label: "Void invoice", destructive: true, separatorBefore: true, onSelect: () => { store.update("invoices", row.id, { status: "Void" }); store.notify(`${row.invoiceNo} voided.`); } },
            ]}
          />
        )}
      />

      <DocumentFormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Create tax invoice"
        description="Invoices are validated against the available value on the selected client purchase order."
        fields={fields}
        initial={clientParam ? { clientId: clientParam } : undefined}
        initialItems={[emptyLine(5)]}
        submitLabel="Create invoice"
        onSubmit={submit}
        renderTotalsNote={(total) => `Invoice total including 15% VAT: ${formatSAR(total)}.`}
      />
    </div>
  );
}
