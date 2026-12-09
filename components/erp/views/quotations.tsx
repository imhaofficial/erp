"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, FileText, Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { DocumentFormDialog } from "@/components/erp/document-form";
import type { FormField, FormValues } from "@/components/erp/form";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { computeTotals, emptyLine } from "@/components/erp/line-items";
import { formatSAR, formatDate, type Quotation } from "@/lib/ksa-data";

export function QuotationsView() {
  const store = useErp();
  const quotations = store.items("quotations");
  const clients = store.items("clients");
  const projects = store.items("projects");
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

  const fields: FormField[] = [
    { key: "clientId", label: "Client", type: "select", required: true, options: clients.map((row) => ({ value: row.id, label: row.name })) },
    { key: "projectId", label: "Project", type: "select", options: projects.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "date", label: "Quotation date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "validUntil", label: "Valid until", type: "date", required: true, defaultValue: "2027-01-08" },
    { key: "status", label: "Status", type: "select", options: ["Draft", "Sent", "Accepted", "Rejected", "Expired"].map((value) => ({ value, label: value })), defaultValue: "Draft" },
    { key: "terms", label: "Terms & conditions", type: "textarea", colSpan: 2, defaultValue: "Prices valid for 30 days. Payment 30 days from invoice. Manpower rates exclude overtime." },
  ];

  const submit = (values: FormValues, items: Parameters<typeof computeTotals>[0]) => {
    const totals = computeTotals(items);
    store.create(
      "quotations",
      {
        quoteNo: `QT-26-${477 + quotations.length}`,
        clientId: values.clientId,
        projectId: values.projectId ?? "",
        date: values.date,
        validUntil: values.validUntil,
        items,
        subtotal: totals.subtotal,
        discount: 0,
        vat: totals.vat,
        total: totals.total,
        status: values.status,
        revision: 1,
        terms: values.terms,
      },
      { label: String(values.clientId) },
    );
    store.notify("Quotation created.");
    setCreateOpen(false);
    return null;
  };

  const convert = (row: Quotation) => {
    if (row.status !== "Accepted") {
      store.notify("Only accepted quotations can be converted.", "error");
      return;
    }
    const id = store.create(
      "purchaseOrders",
      {
        poNo: `PO-26-${2223 + store.items("purchaseOrders").length}`,
        clientId: row.clientId,
        projectId: row.projectId,
        siteId: "",
        quoteId: row.id,
        date: "2026-12-09",
        deliveryDate: "2027-01-15",
        items: row.items,
        subtotal: row.subtotal,
        vat: row.vat,
        total: row.total,
        invoiced: 0,
        status: "Open",
        approvedBy: "Operations Director",
      },
      { label: row.quoteNo },
    );
    store.notify(`Client purchase order created from ${row.quoteNo}.`);
    return id;
  };

  const columns: Column<Quotation>[] = [
    {
      key: "quote",
      header: "Quotation",
      sortValue: (row) => row.quoteNo,
      render: (row) => (
        <Link href={`/quotations/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.quoteNo}</strong>
          <small className="text-[9.5px] text-slate-400">Rev {row.revision} · {formatDate(row.date)}</small>
        </Link>
      ),
    },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[200px] truncate text-[10.5px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name ?? "—"}</span> },
    { key: "items", header: "Lines", align: "right", render: (row) => <span className="tabular-nums">{row.items.length}</span> },
    { key: "subtotal", header: "Subtotal", align: "right", sortValue: (row) => row.subtotal, render: (row) => <span className="tabular-nums">{formatSAR(row.subtotal)}</span> },
    { key: "vat", header: "VAT 15%", align: "right", render: (row) => <span className="tabular-nums text-slate-500">{formatSAR(row.vat)}</span> },
    { key: "total", header: "Total", align: "right", sortValue: (row) => row.total, render: (row) => <span className="font-semibold tabular-nums text-slate-800">{formatSAR(row.total)}</span> },
    { key: "valid", header: "Valid until", sortValue: (row) => row.validUntil, render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{formatDate(row.validUntil)}</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Quotations"
        eyebrow="Sales & operations"
        description="Prepare commercial offers with line items, 15% VAT and validity windows. Accepted quotations convert into client purchase orders in one click."
        breadcrumbs={[{ label: "Sales & operations" }, { label: "Quotations" }]}
        exportRows={quotations.map((row) => ({ Quote: row.quoteNo, Client: clients.find((c) => c.id === row.clientId)?.name, Total: row.total, ValidUntil: row.validUntil, Status: row.status }))}
        exportName="nizam-quotations"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Create quotation</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Quotations" value={quotations.length} icon={<FileText />} sub={`${quotations.filter((row) => row.status === "Sent").length} awaiting response`} />
        <StatCard label="Accepted" value={quotations.filter((row) => row.status === "Accepted").length} icon={<Send />} tone="green" sub={formatSAR(quotations.filter((row) => row.status === "Accepted").reduce((sum, row) => sum + row.total, 0))} />
        <StatCard label="Pipeline value" value={formatSAR(quotations.filter((row) => ["Sent", "Draft"].includes(row.status)).reduce((sum, row) => sum + row.total, 0))} icon={<FileText />} tone="amber" sub="Sent and draft quotations" />
        <StatCard label="Expired" value={quotations.filter((row) => row.status === "Expired").length} icon={<ArrowRight />} tone="rose" sub="Beyond validity date" />
      </StatGrid>

      <DataTable
        rows={quotations}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search quotation number or client…"
        searchFields={(row) => `${row.quoteNo} ${clients.find((c) => c.id === row.clientId)?.name}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Sent", "Accepted", "Rejected", "Expired"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "client", label: "All clients", options: clients.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.clientId === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View quotation", href: `/quotations/${row.id}` },
              { label: "Send to client", hidden: row.status !== "Draft", onSelect: () => { store.update("quotations", row.id, { status: "Sent" }); store.notify(`${row.quoteNo} marked as sent.`); } },
              { label: "Mark accepted", hidden: row.status === "Accepted", onSelect: () => { store.update("quotations", row.id, { status: "Accepted" }); store.notify(`${row.quoteNo} accepted.`); } },
              { label: "Convert to purchase order", hidden: row.status !== "Accepted", onSelect: () => convert(row) },
              { label: "Create revision", onSelect: () => { store.update("quotations", row.id, { revision: row.revision + 1, status: "Draft" }); store.notify(`${row.quoteNo} revision ${row.revision + 1} created.`); } },
            ]}
          />
        )}
      />

      <DocumentFormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Create quotation"
        description="Line totals, VAT and document totals are calculated live."
        fields={fields}
        initialItems={[emptyLine(5)]}
        submitLabel="Create quotation"
        onSubmit={submit}
        renderTotalsNote={(total) => `Quotation total including 15% VAT: ${formatSAR(total)}.`}
      />
    </div>
  );
}
