"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Banknote, Check, Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { invoiceBalance } from "@/lib/metrics";
import { formatSAR, formatDate, type Receipt } from "@/lib/ksa-data";

export function ReceiptsView() {
  const store = useErp();
  const receipts = store.items("receipts");
  const invoices = store.items("invoices");
  const clients = store.items("clients");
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
  const [error, setError] = useState<string | null>(null);

  const openInvoices = invoices.filter((row) => invoiceBalance(row) > 0);

  const fields: FormField[] = [
    { key: "invoiceId", label: "Invoice", type: "select", required: true, options: openInvoices.map((row) => ({ value: row.id, label: `${row.invoiceNo} · balance ${formatSAR(invoiceBalance(row))}` })) },
    { key: "date", label: "Payment date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "method", label: "Payment method", type: "select", required: true, options: ["Bank transfer", "Cheque", "Cash", "Card", "Online"].map((value) => ({ value, label: value })) },
    { key: "amount", label: "Amount received", type: "money", required: true },
    { key: "reference", label: "Reference number", required: true, placeholder: "TRF-824031" },
    { key: "notes", label: "Notes", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    const invoice = invoices.find((row) => row.id === values.invoiceId);
    if (!invoice) return "Select a valid invoice.";
    const amount = Number(values.amount) || 0;
    if (amount <= 0) return "The amount received must be greater than zero.";
    if (amount > invoiceBalance(invoice) + 0.01) {
      setError(`The amount exceeds the outstanding balance of ${formatSAR(invoiceBalance(invoice))} on ${invoice.invoiceNo}.`);
      return null;
    }
    const newPaid = invoice.paid + amount;
    store.create(
      "receipts",
      {
        receiptNo: `RCT-26-${629 + receipts.length}`,
        clientId: invoice.clientId,
        invoiceId: invoice.id,
        date: values.date,
        method: values.method,
        reference: values.reference,
        amount,
        status: "Allocated",
        notes: values.notes,
      },
      { label: invoice.invoiceNo },
    );
    store.update("invoices", invoice.id, {
      paid: newPaid,
      status: newPaid + invoice.credited >= invoice.total ? "Paid" : "Partially paid",
    });
    setError(null);
    store.notify(`Receipt of ${formatSAR(amount)} allocated to ${invoice.invoiceNo}.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Receipt>[] = [
    {
      key: "receipt",
      header: "Receipt",
      sortValue: (row) => row.receiptNo,
      render: (row) => (
        <Link href={`/receipts/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.receiptNo}</strong>
          <small className="text-[9.5px] text-slate-400">{formatDate(row.date)} · {row.method}</small>
        </Link>
      ),
    },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[190px] truncate text-[10.5px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name ?? "—"}</span> },
    { key: "invoice", header: "Invoice", render: (row) => <span className="text-[10px] text-slate-500">{invoices.find((i) => i.id === row.invoiceId)?.invoiceNo ?? "Unallocated"}</span> },
    { key: "reference", header: "Reference", render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{row.reference}</span> },
    { key: "amount", header: "Amount", align: "right", sortValue: (row) => row.amount, render: (row) => <span className="font-semibold tabular-nums text-emerald-700">{formatSAR(row.amount)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Receipts"
        eyebrow="Sales & operations"
        description="Client collections allocated against open invoices. Partial payments update the invoice status and remaining balance immediately."
        breadcrumbs={[{ label: "Sales & operations" }, { label: "Receipts" }]}
        exportRows={receipts.map((row) => ({ Receipt: row.receiptNo, Client: clients.find((c) => c.id === row.clientId)?.name, Invoice: invoices.find((i) => i.id === row.invoiceId)?.invoiceNo, Amount: row.amount, Date: row.date }))}
        exportName="nizam-receipts"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Record receipt</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Receipts" value={receipts.length} icon={<Banknote />} sub={`${receipts.filter((row) => row.status === "Allocated").length} allocated`} />
        <StatCard label="Collected" value={formatSAR(receipts.reduce((sum, row) => sum + row.amount, 0))} icon={<Wallet />} tone="green" sub="Total cash received" />
        <StatCard label="Open invoices" value={openInvoices.length} icon={<Check />} tone="amber" sub={`${formatSAR(openInvoices.reduce((sum, row) => sum + invoiceBalance(row), 0))} outstanding`} />
        <StatCard label="Partial payments" value={invoices.filter((row) => row.status === "Partially paid").length} icon={<Banknote />} tone="blue" sub="Awaiting final settlement" />
      </StatGrid>

      {error ? <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">{error}</div> : null}

      <DataTable
        rows={receipts}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search receipt, client or reference…"
        searchFields={(row) => `${row.receiptNo} ${row.reference} ${clients.find((c) => c.id === row.clientId)?.name} ${row.method}`}
        filters={[
          { key: "method", label: "All methods", options: ["Bank transfer", "Cheque", "Cash", "Card", "Online"].map((value) => ({ value, label: value })), match: (row, value) => row.method === value },
          { key: "client", label: "All clients", options: clients.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.clientId === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View receipt", href: `/receipts/${row.id}` },
              { label: "Print receipt", onSelect: () => window.print() },
              { label: "Reverse allocation", destructive: true, separatorBefore: true, onSelect: () => {
                const invoice = invoices.find((item) => item.id === row.invoiceId);
                if (invoice) {
                  const paid = Math.max(0, invoice.paid - row.amount);
                  store.update("invoices", invoice.id, { paid, status: paid <= 0 ? "Sent" : "Partially paid" }, { silent: true });
                }
                store.remove("receipts", row.id);
                store.notify(`${row.receiptNo} reversed and invoice balance restored.`);
              } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); setError(null); }}
        title="Record client receipt"
        description="Choose an open invoice and enter the amount received. Over-allocation is blocked."
        fields={fields}
        submitLabel="Record receipt"
        size="md"
        onSubmit={submit}
      />
    </div>
  );
}
