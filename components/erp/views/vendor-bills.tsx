"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleAlert, FileText, Plus, Truck } from "lucide-react";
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
import { billBalance } from "@/lib/metrics";
import { daysUntil, formatSAR, formatDate, type VendorBill } from "@/lib/ksa-data";
import { useQueryParam } from "@/components/erp/use-query-param";

export function VendorBillsView() {
  const store = useErp();
  const [deepLink] = useQueryParam("vendor");
  const bills = store.items("vendorBills");
  const vendors = store.items("vendors");
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "vendorId", label: "Vendor", type: "select", required: true, options: vendors.map((row) => ({ value: row.id, label: row.name })) },
    { key: "vendorInvoiceNo", label: "Vendor invoice no.", required: true, placeholder: "SI-71000" },
    { key: "billNo", label: "Internal bill no.", placeholder: "VB-26-425" },
    { key: "billDate", label: "Bill date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "dueDate", label: "Due date", type: "date", required: true, defaultValue: "2027-01-08" },
    { key: "poRef", label: "Purchase order ref." },
    { key: "status", label: "Status", type: "select", options: ["Draft", "Pending approval", "Unpaid", "Partially paid", "Paid", "Overdue"].map((value) => ({ value, label: value })), defaultValue: "Pending approval" },
    { key: "approvedBy", label: "Approved by" },
  ];

  const submit = (values: FormValues, items: Parameters<typeof computeTotals>[0]) => {
    const totals = computeTotals(items);
    store.create(
      "vendorBills",
      {
        billNo: `VB-26-${425 + bills.length}`,
        vendorId: values.vendorId,
        poRef: values.poRef ?? "",
        billDate: values.billDate,
        dueDate: values.dueDate,
        items,
        subtotal: totals.subtotal,
        vat: totals.vat,
        total: totals.total,
        paid: 0,
        status: values.status,
        approvedBy: values.approvedBy ?? "",
      },
      { label: String(values.vendorId) },
    );
    store.notify("Vendor bill recorded.");
    setCreateOpen(false);
    return null;
  };

  const columns: Column<VendorBill>[] = [
    {
      key: "bill",
      header: "Vendor bill",
      sortValue: (row) => row.billNo,
      render: (row) => (
        <Link href={`/vendor-bills/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.billNo}</strong>
          <small className="text-[9.5px] text-slate-400">{vendors.find((v) => v.id === row.vendorId)?.name ?? "—"}</small>
        </Link>
      ),
    },
    { key: "dates", header: "Bill / due", sortValue: (row) => row.dueDate, render: (row) => <span className="whitespace-nowrap text-[10px] tabular-nums text-slate-500">{formatDate(row.billDate)} → {formatDate(row.dueDate)}</span> },
    { key: "total", header: "Total", align: "right", sortValue: (row) => row.total, render: (row) => <span className="tabular-nums">{formatSAR(row.total)}</span> },
    { key: "paid", header: "Paid", align: "right", render: (row) => <span className="tabular-nums text-emerald-700">{formatSAR(row.paid)}</span> },
    { key: "balance", header: "Balance", align: "right", sortValue: (row) => billBalance(row), render: (row) => <span className="font-semibold tabular-nums text-slate-800">{formatSAR(billBalance(row))}</span> },
    { key: "age", header: "Due in", align: "right", sortValue: (row) => daysUntil(row.dueDate), render: (row) => { const days = daysUntil(row.dueDate); return <span className={`tabular-nums text-[10px] ${days < 0 && billBalance(row) > 0 ? "font-semibold text-rose-600" : "text-slate-500"}`}>{days < 0 ? `${Math.abs(days)}d overdue` : `${days}d`}</span>; } },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Vendor bills"
        eyebrow="Finance"
        description="Supplier invoices with approval workflow, VAT input capture and payable ageing. Recording a vendor payment updates the bill balance automatically."
        breadcrumbs={[{ label: "Finance" }, { label: "Vendor bills" }]}
        exportRows={bills.map((row) => ({ Bill: row.billNo, Vendor: vendors.find((v) => v.id === row.vendorId)?.name, Total: row.total, Balance: billBalance(row), Status: row.status }))}
        exportName="nizam-vendor-bills"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Add vendor bill</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Bills recorded" value={bills.length} icon={<FileText />} sub={formatSAR(bills.reduce((sum, row) => sum + row.total, 0))} />
        <StatCard label="Outstanding" value={formatSAR(bills.reduce((sum, row) => sum + billBalance(row), 0))} icon={<Truck />} tone="amber" sub={`${bills.filter((row) => billBalance(row) > 0).length} open bills`} />
        <StatCard label="Overdue" value={formatSAR(bills.filter((row) => billBalance(row) > 0 && daysUntil(row.dueDate) < 0).reduce((sum, row) => sum + billBalance(row), 0))} icon={<CircleAlert />} tone="rose" sub="Past due date" />
        <StatCard label="Pending approval" value={bills.filter((row) => row.status === "Pending approval").length} icon={<FileText />} tone="blue" sub="Awaiting finance sign-off" />
      </StatGrid>

      <DataTable
        rows={bills}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search bill or vendor…"
        searchFields={(row) => `${row.billNo} ${vendors.find((v) => v.id === row.vendorId)?.name}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Pending approval", "Unpaid", "Partially paid", "Paid", "Overdue"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "vendor", label: "All vendors", options: vendors.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.vendorId === value },
        ]}
        initialFilters={deepLink ? { "vendor": deepLink } : undefined}
        selectable
        bulkActions={(ids, clear) => (
          <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("vendorBills", id, { status: "Unpaid", approvedBy: "Finance Manager" }, { silent: true })); store.notify(`${ids.length} bills approved.`); clear(); }}>Approve</Button>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View bill", href: `/vendor-bills/${row.id}` },
              { label: "Approve bill", hidden: row.status !== "Pending approval", onSelect: () => { store.update("vendorBills", row.id, { status: "Unpaid", approvedBy: "Finance Manager" }); store.notify(`${row.billNo} approved.`); } },
              { label: "Record payment", onSelect: () => store.notify("Open Vendor payments to settle this bill.") },
              { label: "Delete bill", destructive: true, separatorBefore: true, onSelect: () => { store.remove("vendorBills", row.id); store.notify(`${row.billNo} deleted.`); } },
            ]}
          />
        )}
      />

      <DocumentFormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Add vendor bill"
        description="Capture the supplier invoice with VAT for input tax reporting."
        fields={fields}
        initialItems={[emptyLine(5)]}
        submitLabel="Record bill"
        onSubmit={submit}
      />
    </div>
  );
}
