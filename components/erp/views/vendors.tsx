"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleDollarSign, Plus, Truck, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { vendorBalance } from "@/lib/metrics";
import { formatAED, EMIRATES, type Vendor } from "@/lib/uae-data";

export function VendorsView() {
  const store = useErp();
  const vendors = store.items("vendors");
  const bills = store.items("vendorBills");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vendor | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "name", label: "Vendor name", required: true, colSpan: 2 },
    { key: "category", label: "Category", type: "select", required: true, options: ["Equipment rental", "Catering", "Safety", "Logistics", "Accommodation", "Medical", "Hardware", "Professional services"].map((value) => ({ value, label: value })) },
    { key: "code", label: "Vendor code", placeholder: "VN-713" },
    { key: "contactPerson", label: "Contact person", required: true },
    { key: "phone", label: "Phone", type: "tel", required: true },
    { key: "email", label: "Email", type: "email" },
    { key: "trn", label: "TRN" },
    { key: "emirate", label: "Emirate", type: "select", options: EMIRATES.map((value) => ({ value, label: value })) },
    { key: "paymentTerms", label: "Payment terms", type: "select", options: ["30 days", "45 days", "60 days", "Cash on delivery"].map((value) => ({ value, label: value })) },
    { key: "status", label: "Status", type: "select", options: ["Active", "Inactive", "Blacklisted"].map((value) => ({ value, label: value })), defaultValue: "Active" },
    { key: "bankName", label: "Bank" },
    { key: "iban", label: "IBAN" },
    { key: "address", label: "Address", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    if (editing) {
      store.update("vendors", editing.id, values);
      store.notify(`${values.name} updated.`);
      setEditing(null);
      return null;
    }
    store.create("vendors", { code: `VN-${701 + vendors.length}`, ...values }, { label: String(values.name) });
    store.notify(`${values.name} added to the vendor directory.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Vendor>[] = [
    {
      key: "name",
      header: "Vendor",
      sortValue: (row) => row.name,
      render: (row) => (
        <Link href={`/vendors/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.name}</strong>
          <small className="text-[9.5px] text-slate-400">{row.code} · {row.category}</small>
        </Link>
      ),
    },
    { key: "contact", header: "Contact", render: (row) => (<span><span className="block text-[10.5px] text-slate-700">{row.contactPerson}</span><small className="text-[9px] text-slate-400">{row.phone}</small></span>) },
    { key: "trn", header: "TRN", render: (row) => <span className="text-[9.5px] tabular-nums text-slate-500">{row.trn}</span> },
    { key: "terms", header: "Terms", render: (row) => <span className="text-[10px] text-slate-600">{row.paymentTerms}</span> },
    { key: "bills", header: "Bills", align: "right", render: (row) => <span className="tabular-nums">{bills.filter((b) => b.vendorId === row.id).length}</span> },
    { key: "payable", header: "Outstanding", align: "right", sortValue: (row) => vendorBalance(store.data, row.id), render: (row) => <span className="font-semibold tabular-nums text-slate-800">{formatAED(vendorBalance(store.data, row.id))}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Vendors"
        eyebrow="Business"
        description="Supplier directory with fictional TRN and bank details, payment terms, associated bills and outstanding payables."
        breadcrumbs={[{ label: "Business" }, { label: "Vendors" }]}
        exportRows={vendors.map((row) => ({ Code: row.code, Name: row.name, Category: row.category, TRN: row.trn, Outstanding: vendorBalance(store.data, row.id), Status: row.status }))}
        exportName="nizam-vendors"
        actions={<Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus data-icon="inline-start" /> Add vendor</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Vendors" value={vendors.length} icon={<Truck />} sub={`${vendors.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Outstanding payables" value={formatAED(vendors.reduce((sum, row) => sum + vendorBalance(store.data, row.id), 0))} icon={<CircleDollarSign />} tone="rose" sub="Across all vendor bills" />
        <StatCard label="Open bills" value={bills.filter((row) => row.total > row.paid).length} icon={<WalletCards />} tone="amber" sub={`${bills.length} bills recorded`} />
        <StatCard label="Categories" value={new Set(vendors.map((row) => row.category)).size} icon={<Truck />} tone="blue" sub="Supplier segmentation" />
      </StatGrid>

      <DataTable
        rows={vendors}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search vendor, category or TRN…"
        searchFields={(row) => `${row.name} ${row.code} ${row.trn} ${row.contactPerson} ${row.category}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Active", "Inactive", "Blacklisted"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "category", label: "All categories", options: [...new Set(vendors.map((row) => row.category))].map((value) => ({ value, label: value })), match: (row, value) => row.category === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View vendor", href: `/vendors/${row.id}` },
              { label: "Edit vendor", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: "Vendor bills", href: `/vendor-bills?vendor=${row.id}` },
              { label: "Record payment", href: `/vendor-payments?new=1&vendor=${row.id}` },
              { label: row.status === "Active" ? "Deactivate" : "Activate", onSelect: () => { store.update("vendors", row.id, { status: row.status === "Active" ? "Inactive" : "Active" }); store.notify(`${row.name} ${row.status === "Active" ? "deactivated" : "activated"}.`); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); if (!value) setEditing(null); }}
        title={editing ? `Edit ${editing.name}` : "Add vendor"}
        description="Bank details are fictional and used for workflow presentation only."
        fields={fields}
        initial={editing ?? undefined}
        submitLabel={editing ? "Save changes" : "Create vendor"}
        size="lg"
        onSubmit={submit}
      />
    </div>
  );
}
