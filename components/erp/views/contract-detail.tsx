"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DetailLayout, RelatedLinks } from "@/components/erp/detail-layout";
import { Panel, DataList } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { formatAED, formatDate } from "@/lib/uae-data";

export function ContractDetailView() {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const contract = store.find("contracts", params?.id ?? "");
  const client = store.items("clients").find((row) => row.id === contract?.clientId);
  const project = store.items("projects").find((row) => row.id === contract?.projectId);
  const invoices = store.items("invoices").filter((row) => row.projectId === contract?.projectId);

  if (!contract) return <Panel title="Contract not found"><Link href="/contracts" className="panel-link">Back to contracts</Link></Panel>;

  const invoiced = invoices.reduce((sum, row) => sum + row.total, 0);
  const retention = contract.value * (contract.retention / 100);

  return (
    <DetailLayout
      title={contract.contractNo}
      subtitle={contract.title}
      backHref="/contracts"
      backLabel="Contracts"
      badges={<StatusBadge status={contract.status} />}
      meta={[
        { label: "Client", value: client ? <Link href={`/clients/${client.id}`} className="hover:text-teal-700">{client.name}</Link> : "—" },
        { label: "Project", value: project ? <Link href={`/projects/${project.id}`} className="hover:text-teal-700">{project.name}</Link> : "—" },
        { label: "Value", value: formatAED(contract.value) },
        { label: "Period", value: `${formatDate(contract.startDate)} → ${formatDate(contract.endDate)}` },
        { label: "Retention", value: `${contract.retention}% (${formatAED(retention)})` },
      ]}
      actions={<Button size="sm" variant="outline" onClick={() => store.notify("Contract PDF download simulated.")}><Download data-icon="inline-start" /> Download PDF</Button>}
      sidebar={
        <Panel title="Related records">
          <RelatedLinks
            title="Navigate"
            links={[
              { label: "Client", href: `/clients/${contract.clientId}`, meta: "Client" },
              { label: "Project", href: `/projects/${contract.projectId}`, meta: "Project" },
              { label: "Invoices", href: `/invoices?project=${contract.projectId}`, meta: `${invoices.length}` },
            ]}
          />
        </Panel>
      }
    >
      <StatGrid className="lg:grid-cols-4">
        <StatCard label="Contract value" value={formatAED(contract.value)} />
        <StatCard label="Invoiced to date" value={formatAED(invoiced)} tone="green" sub={`${Math.round((invoiced / (contract.value || 1)) * 100)}% of contract`} />
        <StatCard label="Retention held" value={formatAED(retention)} tone="amber" sub={`${contract.retention}% withheld`} />
        <StatCard label="Remaining value" value={formatAED(Math.max(0, contract.value - invoiced))} tone="blue" sub="Unbilled balance" />
      </StatGrid>
      <Panel title="Scope of work">
        <p className="text-[11px] leading-relaxed text-slate-600">{contract.scope}</p>
        <DataList
          rows={[
            { label: "Payment terms", value: contract.paymentTerms },
            { label: "Retention", value: `${contract.retention}%` },
            { label: "Start date", value: formatDate(contract.startDate) },
            { label: "End date", value: formatDate(contract.endDate) },
          ]}
        />
      </Panel>
      <Panel title="Milestones" description="Billing milestones tracked against this contract">
        <div className="flex flex-col">
          {contract.milestones.map((milestone) => (
            <div key={milestone.id} className="flex items-center justify-between border-b border-slate-100 py-2 last:border-0">
              <span><strong className="block text-[11px] text-slate-700">{milestone.name}</strong><small className="text-[9.5px] text-slate-400">Due {formatDate(milestone.dueDate)}</small></span>
              <span className="flex items-center gap-2"><span className="tabular-nums text-[10.5px]">{formatAED(milestone.amount)}</span><StatusBadge status={milestone.status} /></span>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Contract documents">
        {contract.documents.length ? (
          <div className="flex flex-col">
            {contract.documents.map((doc) => (
              <div key={doc.name} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                <span><strong className="text-slate-700">{doc.name}</strong><small className="ml-2 text-[9.5px] text-slate-400">{doc.type} · {doc.size}</small></span>
                <button type="button" className="text-teal-700 hover:underline" onClick={() => store.notify(`${doc.name} download simulated.`)}>Download</button>
              </div>
            ))}
          </div>
        ) : <p className="text-[10.5px] text-slate-400">No documents uploaded for this contract yet.</p>}
      </Panel>
    </DetailLayout>
  );
}
