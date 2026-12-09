"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Banknote, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DetailLayout } from "@/components/erp/detail-layout";
import { DocumentPreview } from "@/components/erp/document-preview";
import { StatusBadge } from "@/components/erp/status-badge";
import { Panel } from "@/components/erp/panel";
import { useErp } from "@/lib/store";
import { invoiceBalance } from "@/lib/metrics";
import { daysUntil, formatSAR, formatDate } from "@/lib/ksa-data";

export function InvoiceDetailView() {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const invoice = store.find("invoices", params?.id ?? "");
  const client = store.items("clients").find((row) => row.id === invoice?.clientId);
  const project = store.items("projects").find((row) => row.id === invoice?.projectId);
  const po = store.items("purchaseOrders").find((row) => row.id === invoice?.poId);
  const receipts = store.items("receipts").filter((row) => row.invoiceId === invoice?.id);
  const creditNotes = store.items("creditNotes").filter((row) => row.invoiceId === invoice?.id);

  if (!invoice) return <Panel title="Invoice not found"><Link href="/invoices" className="panel-link">Back to invoices</Link></Panel>;

  const balance = invoiceBalance(invoice);
  const days = daysUntil(invoice.dueDate);

  return (
    <DetailLayout
      title={invoice.invoiceNo}
      subtitle={`${client?.name ?? "Client"} · ${project?.name ?? "No project"}`}
      backHref="/invoices"
      backLabel="Invoices"
      badges={<StatusBadge status={invoice.status} />}
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => window.print()}><Printer data-icon="inline-start" /> Print</Button>
          <Button
            size="sm"
            onClick={() => {
              if (balance <= 0) { store.notify("This invoice is already fully settled.", "error"); return; }
              store.create("receipts", {
                receiptNo: `RCT-26-${629 + store.items("receipts").length}`,
                clientId: invoice.clientId,
                invoiceId: invoice.id,
                date: "2026-12-09",
                method: "Bank transfer",
                reference: `TRF-${Math.floor(Math.random() * 900000 + 100000)}`,
                amount: balance,
                status: "Allocated",
                notes: "Recorded from invoice view",
              }, { label: invoice.invoiceNo });
              store.update("invoices", invoice.id, { paid: invoice.total - invoice.credited, status: "Paid" });
              store.notify(`Payment of ${formatSAR(balance)} recorded and invoice settled.`);
            }}
          >
            <Banknote data-icon="inline-start" /> Record payment
          </Button>
        </>
      }
      sidebar={
        <>
          <Panel title="Payment status">
            <div className="flex flex-col gap-1.5 text-[10.5px] text-slate-600">
              <div className="flex justify-between"><span>Invoice total</span><strong className="tabular-nums">{formatSAR(invoice.total)}</strong></div>
              <div className="flex justify-between"><span>Paid</span><strong className="tabular-nums text-emerald-700">{formatSAR(invoice.paid)}</strong></div>
              <div className="flex justify-between"><span>Credited</span><strong className="tabular-nums">{formatSAR(invoice.credited)}</strong></div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 text-[12px]"><span>Balance</span><strong className="tabular-nums">{formatSAR(balance)}</strong></div>
              <div className="flex justify-between"><span>Status</span><span className={`text-[10px] ${days < 0 && balance > 0 ? "font-semibold text-rose-600" : ""}`}>{balance <= 0 ? "Settled" : days < 0 ? `${Math.abs(days)} days overdue` : `${days} days to due date`}</span></div>
            </div>
          </Panel>
          <Panel title="Allocations">
            <div className="flex flex-col gap-1.5">
              {receipts.map((row) => (
                <Link key={row.id} href={`/receipts/${row.id}`} className="flex items-center justify-between border-b border-slate-100 pb-1 text-[10px] last:border-0">
                  <span><strong className="text-slate-700">{row.receiptNo}</strong><small className="ml-1.5 text-[9px] text-slate-400">{formatDate(row.date)}</small></span>
                  <span className="tabular-nums">{formatSAR(row.amount)}</span>
                </Link>
              ))}
              {creditNotes.map((row) => (
                <Link key={row.id} href={`/credit-notes/${row.id}`} className="flex items-center justify-between border-b border-slate-100 pb-1 text-[10px] text-rose-600 last:border-0">
                  <span><strong>{row.creditNo}</strong><small className="ml-1.5 text-[9px] text-slate-400">Credit note</small></span>
                  <span className="tabular-nums">-{formatSAR(row.total)}</span>
                </Link>
              ))}
              {!receipts.length && !creditNotes.length ? <p className="text-[10px] text-slate-400">No payments or credits allocated yet.</p> : null}
            </div>
          </Panel>
        </>
      }
    >
      <DocumentPreview
        kind="Tax Invoice"
        number={invoice.invoiceNo}
        date={invoice.date}
        secondaryDateLabel="Due date"
        secondaryDate={invoice.dueDate}
        status={invoice.status}
        client={{ name: client?.name ?? "Client", address: client?.billingAddress, trn: client?.trn, phone: client?.phone, email: client?.email }}
        meta={[
          { label: "Project", value: project?.name ?? "—" },
          { label: "Purchase order", value: po?.poNo ?? "—" },
          { label: "Payment terms", value: invoice.paymentTerms },
          { label: "Currency", value: "SAR" },
        ]}
        items={invoice.items}
        notes={`${invoice.notes}${client?.trn ? ` Client TRN ${client.trn} included for VAT purposes.` : ""}`}
      />
    </DetailLayout>
  );
}
