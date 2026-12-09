"use client";

import { useState } from "react";
import Link from "next/link";
import { FileCheck2, PackageCheck, Plus, Receipt } from "lucide-react";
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
import { formatSAR, formatDate, type PurchaseOrder } from "@/lib/ksa-data";

export function PurchaseOrdersView() {
  const store = useErp();
  const orders = store.items("purchaseOrders");
  const clients = store.items("clients");
  const projects = store.items("projects");
  const sites = store.items("sites");
  const quotations = store.items("quotations");
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "clientId", label: "Client", type: "select", required: true, options: clients.map((row) => ({ value: row.id, label: row.name })) },
    { key: "projectId", label: "Project", type: "select", required: true, options: projects.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "siteId", label: "Delivery site", type: "select", options: sites.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "quoteId", label: "Reference quotation", type: "select", options: quotations.map((row) => ({ value: row.id, label: `${row.quoteNo} · ${formatSAR(row.total)}` })) },
    { key: "date", label: "PO date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "deliveryDate", label: "Expected delivery", type: "date", required: true, defaultValue: "2027-01-15" },
    { key: "status", label: "Status", type: "select", options: ["Draft", "Approved", "Open", "Delivered", "Closed", "Cancelled"].map((value) => ({ value, label: value })), defaultValue: "Open" },
    { key: "approvedBy", label: "Approved by", defaultValue: "Operations Director" },
  ];

  const submit = (values: FormValues, items: Parameters<typeof computeTotals>[0]) => {
    const totals = computeTotals(items);
    store.create(
      "purchaseOrders",
      {
        poNo: `PO-26-${2223 + orders.length}`,
        clientId: values.clientId,
        projectId: values.projectId,
        siteId: values.siteId ?? "",
        quoteId: values.quoteId ?? "",
        date: values.date,
        deliveryDate: values.deliveryDate,
        items,
        subtotal: totals.subtotal,
        vat: totals.vat,
        total: totals.total,
        invoiced: 0,
        status: values.status,
        approvedBy: values.approvedBy,
      },
      { label: String(values.projectId) },
    );
    store.notify("Client purchase order created.");
    setCreateOpen(false);
    return null;
  };

  const columns: Column<PurchaseOrder>[] = [
    {
      key: "po",
      header: "Purchase order",
      sortValue: (row) => row.poNo,
      render: (row) => (
        <Link href={`/purchase-orders/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.poNo}</strong>
          <small className="text-[9.5px] text-slate-400">{formatDate(row.date)} · {row.items.length} lines</small>
        </Link>
      ),
    },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[180px] truncate text-[10.5px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name ?? "—"}</span> },
    { key: "project", header: "Project", render: (row) => <span className="block max-w-[160px] truncate text-[10px] text-slate-500">{projects.find((p) => p.id === row.projectId)?.name ?? "—"}</span> },
    { key: "total", header: "Value", align: "right", sortValue: (row) => row.total, render: (row) => <span className="font-semibold tabular-nums">{formatSAR(row.total)}</span> },
    { key: "invoiced", header: "Invoiced", align: "right", sortValue: (row) => row.invoiced, render: (row) => <span className="tabular-nums text-slate-600">{formatSAR(row.invoiced)}</span> },
    { key: "remaining", header: "Available", align: "right", sortValue: (row) => row.total - row.invoiced, render: (row) => <span className={`tabular-nums ${row.total - row.invoiced <= 0 ? "text-slate-400" : "text-emerald-700"}`}>{formatSAR(row.total - row.invoiced)}</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Client purchase orders"
        eyebrow="Sales & operations"
        description="Client commitments with delivery schedules and invoicing utilisation. Remaining value is calculated from certified invoices raised against each order."
        breadcrumbs={[{ label: "Sales & operations" }, { label: "Client purchase orders" }]}
        exportRows={orders.map((row) => ({ PO: row.poNo, Client: clients.find((c) => c.id === row.clientId)?.name, Value: row.total, Invoiced: row.invoiced, Status: row.status }))}
        exportName="nizam-purchase-orders"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Add purchase order</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Purchase orders" value={orders.length} icon={<FileCheck2 />} sub={`${orders.filter((row) => row.status === "Open").length} open`} />
        <StatCard label="Committed value" value={formatSAR(orders.reduce((sum, row) => sum + row.total, 0))} icon={<FileCheck2 />} tone="blue" sub="Across all open orders" />
        <StatCard label="Invoiced" value={formatSAR(orders.reduce((sum, row) => sum + row.invoiced, 0))} icon={<Receipt />} tone="green" sub="Certified against orders" />
        <StatCard label="Available to invoice" value={formatSAR(orders.reduce((sum, row) => sum + Math.max(0, row.total - row.invoiced), 0))} icon={<PackageCheck />} tone="amber" sub="Remaining commitment" />
      </StatGrid>

      <DataTable
        rows={orders}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search PO number, client or project…"
        searchFields={(row) => `${row.poNo} ${clients.find((c) => c.id === row.clientId)?.name} ${projects.find((p) => p.id === row.projectId)?.name}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Approved", "Open", "Delivered", "Closed", "Cancelled"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "client", label: "All clients", options: clients.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.clientId === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View purchase order", href: `/purchase-orders/${row.id}` },
              { label: "Approve order", hidden: row.status !== "Draft", onSelect: () => { store.update("purchaseOrders", row.id, { status: "Approved" }); store.notify(`${row.poNo} approved.`); } },
              { label: "Create delivery note", onSelect: () => store.notify("Open Delivery notes to create a note against this order.") },
              { label: "Raise invoice", onSelect: () => store.notify("Open Invoices to bill against this order.") },
              { label: "Close order", destructive: false, separatorBefore: true, onSelect: () => { store.update("purchaseOrders", row.id, { status: "Closed" }); store.notify(`${row.poNo} closed.`); } },
            ]}
          />
        )}
      />

      <DocumentFormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Add client purchase order"
        description="Record client commitment and available value for invoicing."
        fields={fields}
        initialItems={[emptyLine(5)]}
        submitLabel="Create purchase order"
        onSubmit={submit}
      />
    </div>
  );
}
