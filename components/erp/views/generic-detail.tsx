"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DetailLayout } from "@/components/erp/detail-layout";
import { DocumentPreview } from "@/components/erp/document-preview";
import { Panel, DataList } from "@/components/erp/panel";
import { StatusBadge } from "@/components/erp/status-badge";
import { LineItemsTable } from "@/components/erp/line-items";
import { useErp } from "@/lib/store";
import { billBalance } from "@/lib/metrics";
import { formatSAR, formatDate, type CollectionKey } from "@/lib/ksa-data";

type GenericDoc = {
  id: string;
  companyId: string;
  clientId?: string;
  vendorId?: string;
  invoiceId?: string;
  poId?: string;
  projectId?: string;
  date?: string;
  billDate?: string;
  dueDate?: string;
  items?: import("@/lib/ksa-data").DocumentLine[];
  total?: number;
  subtotal?: number;
  vat?: number;
  amount?: number;
  paid?: number;
  status?: string;
  notes?: string;
  reference?: string;
  method?: string;
  reason?: string;
};

const config: Record<
  string,
  { collection: CollectionKey; label: string; kind: string; back: string; dateField: "date" | "billDate"; amountField: "total" | "amount"; extra?: { label: string; field: keyof GenericDoc }[] }
> = {
  "delivery-notes": { collection: "deliveryNotes", label: "Delivery note", kind: "Delivery Note", back: "/delivery-notes", dateField: "date", amountField: "total" },
  "purchase-orders": { collection: "purchaseOrders", label: "Purchase order", kind: "Client Purchase Order", back: "/purchase-orders", dateField: "date", amountField: "total" },
  receipts: { collection: "receipts", label: "Receipt", kind: "Receipt Voucher", back: "/receipts", dateField: "date", amountField: "amount", extra: [{ label: "Method", field: "method" }, { label: "Reference", field: "reference" }] },
  "credit-notes": { collection: "creditNotes", label: "Credit note", kind: "Credit Note", back: "/credit-notes", dateField: "date", amountField: "total", extra: [{ label: "Reason", field: "reason" }] },
  "vendor-bills": { collection: "vendorBills", label: "Vendor bill", kind: "Vendor Bill", back: "/vendor-bills", dateField: "billDate", amountField: "total" },
  "vendor-payments": { collection: "vendorPayments", label: "Vendor payment", kind: "Payment Voucher", back: "/vendor-payments", dateField: "date", amountField: "amount", extra: [{ label: "Method", field: "method" }, { label: "Reference", field: "reference" }] },
  expenses: { collection: "expenses", label: "Expense", kind: "Expense Voucher", back: "/expenses", dateField: "date", amountField: "amount" },
};

export function GenericDocumentDetailView({ moduleKey }: { moduleKey: keyof typeof config }) {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const settings = config[moduleKey];
  const record = store.find(settings.collection, params?.id ?? "") as GenericDoc | undefined;
  const clients = store.items("clients");
  const vendors = store.items("vendors");
  const invoices = store.items("invoices");
  const projects = store.items("projects");

  if (!record) {
    return (
      <Panel title={`${settings.label} not found`}>
        <Link href={settings.back} className="panel-link">Back to {settings.label.toLowerCase()}s</Link>
      </Panel>
    );
  }

  const client = clients.find((row) => row.id === record.clientId);
  const vendor = vendors.find((row) => row.id === record.vendorId);
  const invoice = invoices.find((row) => row.id === record.invoiceId);
  const project = projects.find((row) => row.id === record.projectId);
  const party = client ?? vendor;
  const items = record.items ?? [];
  const dateValue = record[settings.dateField] ?? record.date ?? "";
  const amount = record[settings.amountField] ?? 0;

  return (
    <DetailLayout
      title={`${settings.kind} · ${record.id.toUpperCase()}`}
      subtitle={party?.name ?? "Internal record"}
      backHref={settings.back}
      backLabel={settings.label}
      badges={record.status ? <StatusBadge status={record.status} /> : undefined}
      meta={[
        { label: "Date", value: formatDate(dateValue) },
        ...(record.dueDate ? [{ label: "Due date", value: formatDate(record.dueDate) }] : []),
        { label: "Value", value: formatSAR(amount) },
        ...(invoice ? [{ label: "Invoice", value: invoice.invoiceNo }] : []),
        ...(project ? [{ label: "Project", value: project.name }] : []),
      ]}
      actions={<Button size="sm" variant="outline" onClick={() => window.print()}><Printer data-icon="inline-start" /> Print</Button>}
      sidebar={
        <>
          <Panel title="Record details">
            <DataList
              rows={[
                ...(settings.extra ?? []).map((extra) => ({ label: extra.label, value: String(record[extra.field] ?? "—") })),
                ...(record.reference ? [{ label: "Reference", value: record.reference }] : []),
                ...(record.paid !== undefined ? [{ label: "Paid", value: formatSAR(record.paid) }] : []),
                ...(record.paid !== undefined && record.total !== undefined ? [{ label: "Balance", value: formatSAR(billBalance({ total: record.total, paid: record.paid } as never)) }] : []),
                { label: "Status", value: record.status ?? "—" },
              ]}
            />
          </Panel>
          {record.notes ? (
            <Panel title="Notes"><p className="text-[10.5px] leading-relaxed text-slate-600">{record.notes}</p></Panel>
          ) : null}
        </>
      }
    >
      {items.length ? (
        <DocumentPreview
          kind={settings.kind}
          number={record.id.toUpperCase()}
          date={dateValue}
          secondaryDateLabel="Due date"
          secondaryDate={record.dueDate}
          status={record.status}
          client={{
            name: party?.name ?? "Internal",
            address: (party as { address?: string; billingAddress?: string })?.billingAddress ?? (party as { address?: string })?.address,
            trn: (party as { trn?: string })?.trn,
            phone: (party as { phone?: string })?.phone,
            email: (party as { email?: string })?.email,
          }}
          meta={[
            ...(project ? [{ label: "Project", value: project.name }] : []),
            ...(invoice ? [{ label: "Invoice", value: invoice.invoiceNo }] : []),
            ...(record.reference ? [{ label: "Reference", value: record.reference }] : []),
          ]}
          items={items}
          notes={record.notes}
        />
      ) : (
        <Panel title="Amount">
          <LineItemsTable
            items={[
              {
                id: "single",
                description: record.reason ?? record.notes ?? settings.kind,
                quantity: 1,
                unit: "unit",
                rate: record.subtotal ?? amount / 1.05,
                discount: 0,
                vatRate: 15,
              },
            ]}
          />
        </Panel>
      )}
      {record.status ? (
        <p className="text-[9.5px] text-slate-400">
          This document is part of the fictional Saudi prototype dataset. All {settings.label.toLowerCase()} actions are simulated in the browser only.
        </p>
      ) : null}
    </DetailLayout>
  );
}
