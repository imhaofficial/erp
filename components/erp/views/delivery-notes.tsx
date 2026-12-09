"use client";

import { useState } from "react";
import Link from "next/link";
import { FileClock, PackageCheck, Plus, Truck } from "lucide-react";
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
import { emptyLine } from "@/components/erp/line-items";
import { formatDate, type DeliveryNote, type DocumentLine } from "@/lib/ksa-data";

export function DeliveryNotesView() {
  const store = useErp();
  const notes = store.items("deliveryNotes");
  const clients = store.items("clients");
  const projects = store.items("projects");
  const sites = store.items("sites");
  const orders = store.items("purchaseOrders");
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "poId", label: "Purchase order", type: "select", required: true, options: orders.map((row) => ({ value: row.id, label: `${row.poNo} · ${clients.find((c) => c.id === row.clientId)?.name ?? ""}` })) },
    { key: "date", label: "Delivery date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "siteId", label: "Delivery site", type: "select", options: sites.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "deliveredBy", label: "Delivered by", defaultValue: "Store Keeper" },
    { key: "receivedBy", label: "Received by", required: true },
    { key: "status", label: "Status", type: "select", options: ["Draft", "Dispatched", "Delivered", "Acknowledged"].map((value) => ({ value, label: value })), defaultValue: "Delivered" },
    { key: "notes", label: "Notes", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues, items: DocumentLine[]) => {
    const po = orders.find((row) => row.id === values.poId);
    store.create(
      "deliveryNotes",
      {
        noteNo: `DN-26-${328 + notes.length}`,
        clientId: po?.clientId ?? "",
        projectId: po?.projectId ?? "",
        siteId: values.siteId ?? po?.siteId ?? "",
        poId: values.poId,
        date: values.date,
        items,
        deliveredBy: values.deliveredBy,
        receivedBy: values.receivedBy,
        status: values.status,
        notes: values.notes,
      },
      { label: String(values.poId) },
    );
    store.notify("Delivery note created.");
    setCreateOpen(false);
    return null;
  };

  const columns: Column<DeliveryNote>[] = [
    {
      key: "note",
      header: "Delivery note",
      sortValue: (row) => row.noteNo,
      render: (row) => (
        <Link href={`/delivery-notes/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.noteNo}</strong>
          <small className="text-[9.5px] text-slate-400">{formatDate(row.date)} · {row.items.length} lines</small>
        </Link>
      ),
    },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[180px] truncate text-[10.5px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name ?? "—"}</span> },
    { key: "site", header: "Site", render: (row) => <span className="text-[10px] text-slate-500">{sites.find((s) => s.id === row.siteId)?.name ?? "—"}</span> },
    { key: "po", header: "Order", render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{orders.find((o) => o.id === row.poId)?.poNo ?? "—"}</span> },
    { key: "receiver", header: "Received by", render: (row) => <span className="text-[10px] text-slate-600">{row.receivedBy}</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Delivery notes"
        eyebrow="Sales & operations"
        description="Site deliveries recorded against client purchase orders with acknowledgement and printable delivery notes."
        breadcrumbs={[{ label: "Sales & operations" }, { label: "Delivery notes" }]}
        exportRows={notes.map((row) => ({ Note: row.noteNo, Client: clients.find((c) => c.id === row.clientId)?.name, Date: row.date, ReceivedBy: row.receivedBy, Status: row.status }))}
        exportName="nizam-delivery-notes"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Create delivery note</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Delivery notes" value={notes.length} icon={<FileClock />} sub={`${notes.filter((row) => row.status === "Acknowledged").length} acknowledged`} />
        <StatCard label="Awaiting signature" value={notes.filter((row) => row.status === "Delivered" || row.status === "Dispatched").length} icon={<Truck />} tone="amber" sub="Client acknowledgement pending" />
        <StatCard label="Sites served" value={new Set(notes.map((row) => row.siteId)).size} icon={<PackageCheck />} tone="blue" sub="Distinct delivery locations" />
        <StatCard label="Closed notes" value={notes.filter((row) => row.status === "Acknowledged").length} icon={<PackageCheck />} tone="green" sub="Signed off by site" />
      </StatGrid>

      <DataTable
        rows={notes}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search note number, client or receiver…"
        searchFields={(row) => `${row.noteNo} ${clients.find((c) => c.id === row.clientId)?.name} ${row.receivedBy}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Dispatched", "Delivered", "Acknowledged"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "client", label: "All clients", options: clients.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.clientId === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View note", href: `/delivery-notes/${row.id}` },
              { label: "Mark delivered", onSelect: () => { store.update("deliveryNotes", row.id, { status: "Delivered" }); store.notify(`${row.noteNo} marked delivered.`); } },
              { label: "Mark acknowledged", onSelect: () => { store.update("deliveryNotes", row.id, { status: "Acknowledged" }); store.notify(`${row.noteNo} acknowledged by site.`); } },
            ]}
          />
        )}
      />

      <DocumentFormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Create delivery note"
        description="Deliveries are recorded against a client purchase order."
        fields={fields}
        initialItems={[emptyLine(0)]}
        submitLabel="Create delivery note"
        onSubmit={submit}
      />
    </div>
  );
}
