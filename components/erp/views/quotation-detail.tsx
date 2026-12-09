"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DetailLayout } from "@/components/erp/detail-layout";
import { DocumentPreview } from "@/components/erp/document-preview";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { Panel } from "@/components/erp/panel";
import { formatSAR } from "@/lib/ksa-data";

export function QuotationDetailView() {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const quote = store.find("quotations", params?.id ?? "");
  const client = store.items("clients").find((row) => row.id === quote?.clientId);
  const project = store.items("projects").find((row) => row.id === quote?.projectId);
  const orders = store.items("purchaseOrders").filter((row) => row.quoteId === quote?.id);

  if (!quote) return <Panel title="Quotation not found"><Link href="/quotations" className="panel-link">Back to quotations</Link></Panel>;

  return (
    <DetailLayout
      title={quote.quoteNo}
      subtitle={`${client?.name ?? "Client"} · Revision ${quote.revision}`}
      backHref="/quotations"
      backLabel="Quotations"
      badges={<StatusBadge status={quote.status} />}
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => window.print()}><Printer data-icon="inline-start" /> Print</Button>
          {quote.status === "Draft" ? <Button size="sm" onClick={() => { store.update("quotations", quote.id, { status: "Sent" }); store.notify("Quotation marked sent."); }}>Send</Button> : null}
          {quote.status === "Sent" ? <Button size="sm" onClick={() => { store.update("quotations", quote.id, { status: "Accepted" }); store.notify("Quotation accepted."); }}>Mark accepted</Button> : null}
          {quote.status === "Accepted" ? (
            <Button
              size="sm"
              onClick={() => {
                store.create("purchaseOrders", {
                  poNo: `PO-26-${2223 + store.items("purchaseOrders").length}`,
                  clientId: quote.clientId, projectId: quote.projectId, siteId: "", quoteId: quote.id,
                  date: "2026-12-09", deliveryDate: "2027-01-15", items: quote.items,
                  subtotal: quote.subtotal, vat: quote.vat, total: quote.total, invoiced: 0,
                  status: "Open", approvedBy: "Operations Director",
                }, { label: quote.quoteNo });
                store.notify("Client purchase order created.");
              }}
            >
              Convert to PO
            </Button>
          ) : null}
        </>
      }
      sidebar={
        <Panel title="Summary">
          <div className="flex flex-col gap-1.5 text-[10.5px] text-slate-600">
            <div className="flex justify-between"><span>Subtotal</span><strong className="tabular-nums">{formatSAR(quote.subtotal)}</strong></div>
            <div className="flex justify-between"><span>VAT 15%</span><strong className="tabular-nums">{formatSAR(quote.vat)}</strong></div>
            <div className="flex justify-between border-t border-slate-200 pt-1.5 text-[12px]"><span>Total</span><strong className="tabular-nums">{formatSAR(quote.total)}</strong></div>
          </div>
          <div className="mt-3 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
            <p><strong>Project:</strong> {project?.name ?? "Not linked"}</p>
            <p className="mt-1"><strong>Linked orders:</strong> {orders.length ? orders.map((order) => order.poNo).join(", ") : "None yet"}</p>
          </div>
        </Panel>
      }
    >
      <DocumentPreview
        kind="Quotation"
        number={quote.quoteNo}
        date={quote.date}
        secondaryDateLabel="Valid until"
        secondaryDate={quote.validUntil}
        status={quote.status}
        client={{ name: client?.name ?? "Client", address: client?.billingAddress, trn: client?.trn, phone: client?.phone, email: client?.email }}
        meta={[
          { label: "Project", value: project?.name ?? "—" },
          { label: "Revision", value: String(quote.revision) },
          { label: "Prepared by", value: "Operations" },
          { label: "Currency", value: "SAR" },
        ]}
        items={quote.items}
        notes={quote.terms}
      />
    </DetailLayout>
  );
}
