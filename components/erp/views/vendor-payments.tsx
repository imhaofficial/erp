"use client";

import { useState } from "react";
import Link from "next/link";
import { Banknote, Plus, Truck, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { billBalance } from "@/lib/metrics";
import { formatAED, formatDate, type VendorPayment } from "@/lib/uae-data";
import { useQueryParam } from "@/components/erp/use-query-param";

export function VendorPaymentsView() {
  const store = useErp();
  const [vendorParam] = useQueryParam("vendor");
  const payments = store.items("vendorPayments");
  const bills = store.items("vendorBills");
  const vendors = store.items("vendors");
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useCreateFlag();
  const [error, setError] = useState<string | null>(null);

  const openBills = bills.filter((row) => billBalance(row) > 0);

  const fields: FormField[] = [
    { key: "billId", label: "Vendor bill", type: "select", required: true, options: openBills.map((row) => ({ value: row.id, label: `${row.billNo} · ${vendors.find((v) => v.id === row.vendorId)?.name} · balance ${formatAED(billBalance(row))}` })) },
    { key: "date", label: "Payment date", type: "date", required: true, defaultValue: "2026-12-09" },
    { key: "method", label: "Payment method", type: "select", required: true, options: ["Bank transfer", "Cheque", "Cash", "Online"].map((value) => ({ value, label: value })) },
    { key: "amount", label: "Amount paid", type: "money", required: true },
    { key: "reference", label: "Reference", required: true, placeholder: "TRF-640015" },
    { key: "notes", label: "Notes", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    const bill = bills.find((row) => row.id === values.billId);
    if (!bill) return "Select a valid vendor bill.";
    const amount = Number(values.amount) || 0;
    if (amount <= 0) return "The payment amount must be greater than zero.";
    if (amount > billBalance(bill) + 0.01) {
      setError(`The payment exceeds the outstanding balance of ${formatAED(billBalance(bill))} on ${bill.billNo}.`);
      return null;
    }
    store.create(
      "vendorPayments",
      {
        paymentNo: `VP-26-${517 + payments.length}`,
        vendorId: bill.vendorId,
        billId: bill.id,
        date: values.date,
        method: values.method,
        reference: values.reference,
        amount,
        status: "Allocated",
        notes: values.notes,
      },
      { label: bill.billNo },
    );
    const paid = bill.paid + amount;
    store.update("vendorBills", bill.id, { paid, status: paid >= bill.total ? "Paid" : "Partially paid" }, { silent: true });
    setError(null);
    store.notify(`${formatAED(amount)} paid against ${bill.billNo}.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<VendorPayment>[] = [
    {
      key: "payment",
      header: "Payment",
      sortValue: (row) => row.paymentNo,
      render: (row) => (
        <Link href={`/vendor-payments/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.paymentNo}</strong>
          <small className="text-[9.5px] text-slate-400">{formatDate(row.date)} · {row.method}</small>
        </Link>
      ),
    },
    { key: "vendor", header: "Vendor", render: (row) => <span className="block max-w-[190px] truncate text-[10.5px] text-slate-600">{vendors.find((v) => v.id === row.vendorId)?.name ?? "—"}</span> },
    { key: "bill", header: "Bill", render: (row) => <span className="text-[10px] text-slate-500">{bills.find((b) => b.id === row.billId)?.billNo ?? "Unallocated"}</span> },
    { key: "reference", header: "Reference", render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{row.reference}</span> },
    { key: "amount", header: "Amount", align: "right", sortValue: (row) => row.amount, render: (row) => <span className="font-semibold tabular-nums text-rose-600">{formatAED(row.amount)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Vendor payments"
        eyebrow="Finance"
        description="Outgoing payments allocated to supplier bills. Partial settlement is supported and the bill balance updates immediately."
        breadcrumbs={[{ label: "Finance" }, { label: "Vendor payments" }]}
        exportRows={payments.map((row) => ({ Payment: row.paymentNo, Vendor: vendors.find((v) => v.id === row.vendorId)?.name, Bill: bills.find((b) => b.id === row.billId)?.billNo, Amount: row.amount, Date: row.date }))}
        exportName="nizam-vendor-payments"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Record payment</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Payments" value={payments.length} icon={<WalletCards />} sub="Recorded vouchers" />
        <StatCard label="Total paid" value={formatAED(payments.reduce((sum, row) => sum + row.amount, 0))} icon={<Banknote />} tone="green" sub="Cash out to suppliers" />
        <StatCard label="Open bills" value={openBills.length} icon={<Truck />} tone="amber" sub={formatAED(openBills.reduce((sum, row) => sum + billBalance(row), 0))} />
        <StatCard label="Fully settled bills" value={bills.filter((row) => row.status === "Paid").length} icon={<Banknote />} tone="blue" sub="No balance remaining" />
      </StatGrid>

      {error ? <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">{error}</div> : null}

      <DataTable
        rows={payments}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search payment, vendor or reference…"
        searchFields={(row) => `${row.paymentNo} ${row.reference} ${vendors.find((v) => v.id === row.vendorId)?.name} ${row.method}`}
        filters={[
          { key: "method", label: "All methods", options: ["Bank transfer", "Cheque", "Cash", "Online"].map((value) => ({ value, label: value })), match: (row, value) => row.method === value },
          { key: "vendor", label: "All vendors", options: vendors.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.vendorId === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View voucher", href: `/vendor-payments/${row.id}` },
              { label: "Reverse payment", destructive: true, onSelect: () => {
                const bill = bills.find((item) => item.id === row.billId);
                if (bill) {
                  const paid = Math.max(0, bill.paid - row.amount);
                  store.update("vendorBills", bill.id, { paid, status: paid <= 0 ? "Unpaid" : "Partially paid" }, { silent: true });
                }
                store.remove("vendorPayments", row.id);
                store.notify(`${row.paymentNo} reversed and bill balance restored.`);
              } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); setError(null); }}
        title="Record vendor payment"
        description="Payments cannot exceed the outstanding balance of the selected bill."
        fields={fields}
        initial={vendorParam ? { vendorId: vendorParam } : undefined}
        submitLabel="Record payment"
        size="md"
        onSubmit={submit}
      />
    </div>
  );
}
