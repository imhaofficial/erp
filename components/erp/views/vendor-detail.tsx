"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DetailLayout, RelatedLinks } from "@/components/erp/detail-layout";
import { Panel, DataList } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { billBalance } from "@/lib/metrics";
import { formatAED, formatDate } from "@/lib/uae-data";

export function VendorDetailView() {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const vendor = store.find("vendors", params?.id ?? "");
  const bills = store.items("vendorBills").filter((row) => row.vendorId === vendor?.id);
  const payments = store.items("vendorPayments").filter((row) => row.vendorId === vendor?.id);

  if (!vendor) return <Panel title="Vendor not found"><Link href="/vendors" className="panel-link">Back to vendors</Link></Panel>;

  const outstanding = bills.reduce((sum, row) => sum + billBalance(row), 0);
  const paid = payments.reduce((sum, row) => sum + row.amount, 0);

  return (
    <DetailLayout
      title={vendor.name}
      subtitle={`${vendor.code} · ${vendor.category} · ${vendor.emirate}`}
      backHref="/vendors"
      backLabel="Vendors"
      badges={<StatusBadge status={vendor.status} />}
      meta={[
        { label: "Contact", value: `${vendor.contactPerson} · ${vendor.phone}` },
        { label: "TRN", value: vendor.trn },
        { label: "Payment terms", value: vendor.paymentTerms },
        { label: "Outstanding", value: <span className="font-semibold text-rose-600">{formatAED(outstanding)}</span> },
      ]}
      actions={<Button size="sm" render={<Link href="/vendor-bills?new=1" />}>Add bill</Button>}
      sidebar={
        <Panel title="Bank details">
          <DataList
            rows={[
              { label: "Bank", value: vendor.bankName },
              { label: "IBAN", value: <span className="break-all text-[10px]">{vendor.iban}</span> },
              { label: "Email", value: vendor.email },
              { label: "Address", value: vendor.address },
            ]}
          />
          <div className="mt-3">
            <RelatedLinks title="Navigate" links={[{ label: "Vendor bills", href: `/vendor-bills?vendor=${vendor.id}`, meta: `${bills.length}` }, { label: "Vendor payments", href: `/vendor-payments?vendor=${vendor.id}`, meta: `${payments.length}` }]} />
          </div>
        </Panel>
      }
    >
      <StatGrid className="lg:grid-cols-3">
        <StatCard label="Billed" value={formatAED(bills.reduce((sum, row) => sum + row.total, 0))} sub={`${bills.length} bills`} />
        <StatCard label="Paid" value={formatAED(paid)} tone="green" sub={`${payments.length} payments`} />
        <StatCard label="Outstanding" value={formatAED(outstanding)} tone="rose" sub="Payable balance" />
      </StatGrid>
      <Panel title="Vendor bills">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-[11px]">
            <thead className="border-b border-slate-200 text-left text-[9px] uppercase tracking-wide text-slate-500">
              <tr><th className="py-1.5">Bill</th><th className="py-1.5">Date</th><th className="py-1.5">Due</th><th className="py-1.5 text-right">Total</th><th className="py-1.5 text-right">Balance</th><th className="py-1.5">Status</th></tr>
            </thead>
            <tbody>
              {bills.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="py-1.5"><Link href={`/vendor-bills/${row.id}`} className="text-teal-700 hover:underline">{row.billNo}</Link></td>
                  <td className="py-1.5 tabular-nums text-slate-500">{formatDate(row.billDate)}</td>
                  <td className="py-1.5 tabular-nums text-slate-500">{formatDate(row.dueDate)}</td>
                  <td className="py-1.5 text-right tabular-nums">{formatAED(row.total)}</td>
                  <td className="py-1.5 text-right font-medium tabular-nums">{formatAED(billBalance(row))}</td>
                  <td className="py-1.5"><StatusBadge status={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </DetailLayout>
  );
}
