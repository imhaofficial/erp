"use client";

import { useState } from "react";
import Link from "next/link";
import { FileArchive, FileCheck2, Plus, Undo2 } from "lucide-react";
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
import { useCreateFlag } from "@/components/erp/use-query-param";
import { invoiceBalance } from "@/lib/metrics";
import { formatSAR, formatDate, type CreditNote } from "@/lib/ksa-data";

export function CreditNotesView() {
  const store = useErp();
  const notes = store.items("creditNotes");
  const invoices = store.items("invoices");
  const clients = store.items("clients");
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "invoiceId", label: "Original invoice", type: "select", required: true, options: invoices.map((row) => ({ value: row.id, label: `${row.invoiceNo} · ${clients.find((c) => c.id === row.clientId)?.name ?? ""}` })) },
    { key: "date", label: "Credit date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "reason", label: "Reason", type: "select", required: true, options: ["Service adjustment", "Rate correction", "Credit for downtime", "Scope reduction", "Billing error"].map((value) => ({ value, label: value })) },
    { key: "status", label: "Status", type: "select", options: ["Draft", "Issued"].map((value) => ({ value, label: value })), defaultValue: "Draft" },
  ];

  const submit = (values: FormValues, items: Parameters<typeof computeTotals>[0]) => {
    const invoice = invoices.find((row) => row.id === values.invoiceId);
    if (!invoice) return "Select a valid invoice.";
    const totals = computeTotals(items);
    if (totals.total > invoiceBalance(invoice)) {
      return `The credit note value (${formatSAR(totals.total)}) exceeds the outstanding balance on ${invoice.invoiceNo} (${formatSAR(invoiceBalance(invoice))}).`;
    }
    store.create(
      "creditNotes",
      {
        creditNo: `CN-26-${109 + notes.length}`,
        clientId: invoice.clientId,
        invoiceId: invoice.id,
        date: values.date,
        reason: values.reason,
        items,
        subtotal: totals.subtotal,
        vat: totals.vat,
        total: totals.total,
        status: values.status,
      },
      { label: invoice.invoiceNo },
    );
    store.notify("Credit note created in draft.");
    setCreateOpen(false);
    return null;
  };

  const issue = (note: CreditNote) => {
    if (note.status !== "Draft") { store.notify("Only draft credit notes can be issued.", "error"); return; }
    const invoice = invoices.find((row) => row.id === note.invoiceId);
    store.update("creditNotes", note.id, { status: "Issued" });
    if (invoice) {
      const credited = invoice.credited + note.total;
      store.update("invoices", invoice.id, {
        credited,
        status: invoice.paid + credited >= invoice.total ? "Paid" : invoice.status,
      }, { silent: true });
    }
    store.notify(`${note.creditNo} issued and applied to the invoice.`);
  };

  const columns: Column<CreditNote>[] = [
    {
      key: "credit",
      header: "Credit note",
      sortValue: (row) => row.creditNo,
      render: (row) => (
        <Link href={`/credit-notes/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.creditNo}</strong>
          <small className="text-[9.5px] text-slate-400">{formatDate(row.date)} · {row.reason}</small>
        </Link>
      ),
    },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[180px] truncate text-[10.5px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name ?? "—"}</span> },
    { key: "invoice", header: "Invoice", render: (row) => <span className="text-[10px] text-slate-500">{invoices.find((i) => i.id === row.invoiceId)?.invoiceNo ?? "—"}</span> },
    { key: "subtotal", header: "Net", align: "right", render: (row) => <span className="tabular-nums">{formatSAR(row.subtotal)}</span> },
    { key: "vat", header: "VAT", align: "right", render: (row) => <span className="tabular-nums text-slate-500">{formatSAR(row.vat)}</span> },
    { key: "total", header: "Credit total", align: "right", sortValue: (row) => row.total, render: (row) => <span className="font-semibold tabular-nums text-rose-600">{formatSAR(row.total)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Credit notes"
        eyebrow="Sales & operations"
        description="Controlled invoice adjustments with VAT impact. Issuing a credit note reduces the invoice balance and is captured in the audit trail."
        breadcrumbs={[{ label: "Sales & operations" }, { label: "Credit notes" }]}
        exportRows={notes.map((row) => ({ Credit: row.creditNo, Client: clients.find((c) => c.id === row.clientId)?.name, Invoice: invoices.find((i) => i.id === row.invoiceId)?.invoiceNo, Total: row.total, Status: row.status }))}
        exportName="nizam-credit-notes"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Create credit note</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Credit notes" value={notes.length} icon={<FileArchive />} sub={`${notes.filter((row) => row.status === "Issued").length} issued`} />
        <StatCard label="Total credited" value={formatSAR(notes.filter((row) => row.status !== "Draft").reduce((sum, row) => sum + row.total, 0))} icon={<Undo2 />} tone="rose" sub="Applied against invoices" />
        <StatCard label="Drafts" value={notes.filter((row) => row.status === "Draft").length} icon={<FileCheck2 />} tone="amber" sub="Awaiting issue" />
        <StatCard label="VAT adjustment" value={formatSAR(notes.filter((row) => row.status !== "Draft").reduce((sum, row) => sum + row.vat, 0))} icon={<FileArchive />} tone="violet" sub="Output VAT reduced" />
      </StatGrid>

      <DataTable
        rows={notes}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search credit note, client or reason…"
        searchFields={(row) => `${row.creditNo} ${row.reason} ${clients.find((c) => c.id === row.clientId)?.name}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Issued", "Applied", "Void"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "reason", label: "All reasons", options: ["Service adjustment", "Rate correction", "Credit for downtime", "Scope reduction", "Billing error"].map((value) => ({ value, label: value })), match: (row, value) => row.reason === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View credit note", href: `/credit-notes/${row.id}` },
              { label: "Issue credit note", hidden: row.status !== "Draft", onSelect: () => issue(row) },
              { label: "Void credit note", destructive: true, separatorBefore: true, hidden: row.status === "Void", onSelect: () => { store.update("creditNotes", row.id, { status: "Void" }); store.notify(`${row.creditNo} voided.`); } },
            ]}
          />
        )}
      />

      <DocumentFormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Create credit note"
        description="Credit notes cannot exceed the outstanding invoice balance."
        fields={fields}
        initialItems={[emptyLine(5)]}
        submitLabel="Create credit note"
        onSubmit={submit}
      />
    </div>
  );
}
