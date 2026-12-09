"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DetailLayout, RelatedLinks } from "@/components/erp/detail-layout";
import { Panel, DataList } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { clientBalance, invoiceBalance } from "@/lib/metrics";
import { formatAED, formatDate } from "@/lib/uae-data";

export function ClientDetailView() {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const [tab, setTab] = useState("overview");
  const client = store.find("clients", params?.id ?? "");
  const projects = store.items("projects").filter((row) => row.clientId === client?.id);
  const invoices = store.items("invoices").filter((row) => row.clientId === client?.id);
  const contracts = store.items("contracts").filter((row) => row.clientId === client?.id);
  const receipts = store.items("receipts").filter((row) => row.clientId === client?.id);
  const workers = store.items("workers").filter((row) => row.clientId === client?.id);
  const audit = useMemo(
    () => store.items("auditLogs").filter((row) => row.record.includes(client?.code ?? "—")).slice(0, 8),
    [store, client?.code],
  );

  if (!client) {
    return <Panel title="Client not found"><Link href="/clients" className="panel-link">Back to clients</Link></Panel>;
  }

  const balance = clientBalance(store.data, client.id);
  const revenue = invoices.reduce((sum, row) => sum + row.total, 0);
  const collected = receipts.reduce((sum, row) => sum + row.amount, 0);

  return (
    <DetailLayout
      title={client.name}
      subtitle={`${client.type} client · ${client.emirate} · ${client.classification}`}
      backHref="/clients"
      backLabel="Clients"
      badges={<><StatusBadge status={client.status} /><span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-600">{client.code}</span></>}
      meta={[
        { label: "TRN", value: client.trn },
        { label: "Contact", value: `${client.contactPerson} · ${client.contactTitle}` },
        { label: "Payment terms", value: client.paymentTerms },
        { label: "Credit limit", value: formatAED(client.creditLimit) },
        { label: "Outstanding", value: <span className="font-semibold text-rose-600">{formatAED(balance)}</span> },
      ]}
      actions={
        <>
          <Button size="sm" variant="outline" render={<Link href={`/invoices?client=${client.id}`} />}>Invoices</Button>
          <Button size="sm" render={<Link href="/invoices?new=1" />}>Create invoice</Button>
        </>
      }
      tabs={[
        { id: "overview", label: "Overview" },
        { id: "projects", label: "Projects", count: projects.length },
        { id: "invoices", label: "Invoices", count: invoices.length },
        { id: "contracts", label: "Contracts", count: contracts.length },
        { id: "payments", label: "Payments", count: receipts.length },
        { id: "activity", label: "Activity" },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      sidebar={
        <>
          <Panel title="Billing details">
            <DataList
              rows={[
                { label: "Billing address", value: client.billingAddress },
                { label: "Emirate", value: client.emirate },
                { label: "Phone", value: client.phone },
                { label: "Email", value: client.email },
                { label: "TRN", value: client.trn },
                { label: "Workers deployed", value: workers.length },
              ]}
            />
          </Panel>
          <Panel title="Linked records">
            <RelatedLinks
              title="Navigate"
              links={[
                { label: "Projects", href: `/projects?client=${client.id}`, meta: `${projects.length}` },
                { label: "Invoices", href: `/invoices?client=${client.id}`, meta: `${invoices.length}` },
                { label: "Contracts", href: `/contracts?client=${client.id}`, meta: `${contracts.length}` },
                { label: "Receipts", href: `/receipts?client=${client.id}`, meta: `${receipts.length}` },
                { label: "Client report", href: "/client-reports", meta: "Report" },
              ]}
            />
          </Panel>
        </>
      }
    >
      {tab === "overview" ? (
        <>
          <StatGrid className="lg:grid-cols-4">
            <StatCard label="Contract value" value={formatAED(contracts.reduce((sum, row) => sum + row.value, 0))} sub={`${contracts.length} contracts`} />
            <StatCard label="Invoiced" value={formatAED(revenue)} tone="blue" sub={`${invoices.length} invoices`} />
            <StatCard label="Collected" value={formatAED(collected)} tone="green" sub={`${receipts.length} receipts`} />
            <StatCard label="Outstanding" value={formatAED(balance)} tone="rose" sub="Balance receivable" />
          </StatGrid>
          <Panel title="Recent invoices">
            <div className="flex flex-col">
              {invoices.slice(0, 6).map((row) => (
                <Link key={row.id} href={`/invoices/${row.id}`} className="flex items-center justify-between gap-2 border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                  <span><strong className="text-slate-700">{row.invoiceNo}</strong><small className="ml-2 text-[9.5px] text-slate-400">{formatDate(row.date)} · due {formatDate(row.dueDate)}</small></span>
                  <span className="flex items-center gap-2"><span className="tabular-nums">{formatAED(row.total)}</span><StatusBadge status={row.status} /></span>
                </Link>
              ))}
              {!invoices.length ? <p className="py-2 text-[10.5px] text-slate-400">No invoices issued yet.</p> : null}
            </div>
          </Panel>
          <Panel title="Notes">
            <p className="text-[11px] leading-relaxed text-slate-600">{client.notes || "No notes recorded."}</p>
          </Panel>
        </>
      ) : null}

      {tab === "projects" ? (
        <Panel title="Projects">
          <div className="flex flex-col">
            {projects.map((row) => (
              <Link key={row.id} href={`/projects/${row.id}`} className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 last:border-0">
                <span><strong className="block text-[11px] text-slate-700">{row.name}</strong><small className="text-[9.5px] text-slate-400">{row.code} · {row.manager} · {row.progress}% complete</small></span>
                <span className="text-right"><span className="block text-[10.5px] tabular-nums text-slate-700">{formatAED(row.contractValue)}</span><StatusBadge status={row.status} /></span>
              </Link>
            ))}
            {!projects.length ? <p className="py-2 text-[10.5px] text-slate-400">No projects linked to this client.</p> : null}
          </div>
        </Panel>
      ) : null}

      {tab === "invoices" ? (
        <Panel title="Invoices & balances">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-[11px]">
              <thead className="border-b border-slate-200 text-left text-[9px] uppercase tracking-wide text-slate-500">
                <tr><th className="py-1.5">Invoice</th><th className="py-1.5">Date</th><th className="py-1.5">Due</th><th className="py-1.5 text-right">Total</th><th className="py-1.5 text-right">Balance</th><th className="py-1.5">Status</th></tr>
              </thead>
              <tbody>
                {invoices.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="py-1.5"><Link href={`/invoices/${row.id}`} className="text-teal-700 hover:underline">{row.invoiceNo}</Link></td>
                    <td className="py-1.5 tabular-nums text-slate-500">{formatDate(row.date)}</td>
                    <td className="py-1.5 tabular-nums text-slate-500">{formatDate(row.dueDate)}</td>
                    <td className="py-1.5 text-right tabular-nums">{formatAED(row.total)}</td>
                    <td className="py-1.5 text-right font-medium tabular-nums">{formatAED(invoiceBalance(row))}</td>
                    <td className="py-1.5"><StatusBadge status={row.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : null}

      {tab === "contracts" ? (
        <Panel title="Contracts">
          <div className="flex flex-col">
            {contracts.map((row) => (
              <Link key={row.id} href={`/contracts/${row.id}`} className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 last:border-0">
                <span><strong className="block text-[11px] text-slate-700">{row.contractNo}</strong><small className="text-[9.5px] text-slate-400">{row.title}</small></span>
                <span className="text-right"><span className="block text-[10.5px] tabular-nums">{formatAED(row.value)}</span><StatusBadge status={row.status} /></span>
              </Link>
            ))}
            {!contracts.length ? <p className="py-2 text-[10.5px] text-slate-400">No contracts recorded.</p> : null}
          </div>
        </Panel>
      ) : null}

      {tab === "payments" ? (
        <Panel title="Payment history">
          <div className="flex flex-col">
            {receipts.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-2 border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                <span><strong className="text-slate-700">{row.receiptNo}</strong><small className="ml-2 text-[9.5px] text-slate-400">{formatDate(row.date)} · {row.method} · {row.reference}</small></span>
                <span className="tabular-nums font-medium">{formatAED(row.amount)}</span>
              </div>
            ))}
            {!receipts.length ? <p className="py-2 text-[10.5px] text-slate-400">No payments received.</p> : null}
          </div>
        </Panel>
      ) : null}

      {tab === "activity" ? (
        <Panel title="Activity">
          {audit.length ? (
            <div className="flex flex-col">
              {audit.map((row) => (
                <div key={row.id} className="border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                  <strong className="text-slate-700">{row.action} · {row.module}</strong>
                  <p className="text-[9.5px] text-slate-400">{row.details}</p>
                </div>
              ))}
            </div>
          ) : <p className="py-2 text-[10.5px] text-slate-400">No audit entries for this client yet.</p>}
        </Panel>
      ) : null}
    </DetailLayout>
  );
}
