"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { DetailLayout, RelatedLinks } from "@/components/erp/detail-layout";
import { Panel, DataList } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { formatAED, formatDate, getWorkerName } from "@/lib/uae-data";

export function ProjectDetailView() {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const [tab, setTab] = useState("overview");
  const project = store.find("projects", params?.id ?? "");
  const sites = store.items("sites").filter((row) => row.projectId === project?.id);
  const workers = store.items("workers").filter((row) => row.projectId === project?.id);
  const invoices = store.items("invoices").filter((row) => row.projectId === project?.id);
  const expenses = store.items("expenses").filter((row) => row.projectId === project?.id);
  const contracts = store.items("contracts").filter((row) => row.projectId === project?.id);
  const assignments = store.items("assignments").filter((row) => row.projectId === project?.id);
  const payroll = store.items("payroll");

  const labourCost = useMemo(
    () =>
      payroll
        .filter((row) => workers.some((worker) => worker.id === row.workerId))
        .reduce((sum, row) => sum + row.grossSalary * 0.35, 0),
    [payroll, workers],
  );

  if (!project) {
    return <Panel title="Project not found"><Link href="/projects" className="panel-link">Back to projects</Link></Panel>;
  }

  const client = store.find("clients", project.clientId);
  const revenue = invoices.reduce((sum, row) => sum + row.total, 0);
  const directCost = expenses.reduce((sum, row) => sum + row.amount, 0);
  const cost = directCost + labourCost;
  const profit = revenue - cost;
  const margin = revenue ? Math.round((profit / revenue) * 100) : 0;

  const series = invoices
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-6)
    .map((row) => ({ name: row.invoiceNo.slice(-4), revenue: Math.round(row.total), cost: Math.round(directCost / Math.max(1, invoices.length)) }));

  return (
    <DetailLayout
      title={project.name}
      subtitle={`${project.code} · ${client?.name ?? "Client"} · Managed by ${project.manager}`}
      backHref="/projects"
      backLabel="Projects"
      badges={<><StatusBadge status={project.status} /><span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] text-slate-600">{project.progress}% complete</span></>}
      meta={[
        { label: "Contract value", value: formatAED(project.contractValue) },
        { label: "Budget", value: formatAED(project.budget) },
        { label: "Timeline", value: `${formatDate(project.startDate)} → ${formatDate(project.endDate)}` },
        { label: "Workforce", value: `${workers.length} workers · ${sites.length} sites` },
        { label: "Margin", value: <span className={margin >= 20 ? "text-emerald-700" : "text-amber-700"}>{margin}%</span> },
      ]}
      actions={<Button size="sm" variant="outline" render={<Link href={`/invoices?project=${project.id}`} />}>Project invoices</Button>}
      tabs={[
        { id: "overview", label: "Overview" },
        { id: "workforce", label: "Workforce", count: workers.length },
        { id: "sites", label: "Sites", count: sites.length },
        { id: "finance", label: "Finance", count: invoices.length },
        { id: "contracts", label: "Contracts", count: contracts.length },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      sidebar={
        <>
          <Panel title="Project controls">
            <div className="flex flex-col gap-2 text-[10.5px] text-slate-600">
              <div className="flex justify-between"><span>Budget used</span><strong>{Math.round((cost / (project.budget || 1)) * 100)}%</strong></div>
              <span className="block h-1.5 w-full overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-teal-600" style={{ width: `${Math.min(100, Math.round((cost / (project.budget || 1)) * 100))}%` }} /></span>
              <div className="flex justify-between"><span>Progress</span><strong>{project.progress}%</strong></div>
              <span className="block h-1.5 w-full overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-sky-600" style={{ width: `${project.progress}%` }} /></span>
            </div>
          </Panel>
          <Panel title="Related records">
            <RelatedLinks
              title="Navigate"
              links={[
                { label: client?.name ?? "Client", href: `/clients/${project.clientId}`, meta: "Client" },
                { label: "Sites", href: `/sites?project=${project.id}`, meta: `${sites.length}` },
                { label: "Invoices", href: `/invoices?project=${project.id}`, meta: `${invoices.length}` },
                { label: "Expenses", href: `/expenses?project=${project.id}`, meta: `${expenses.length}` },
                { label: "Profitability", href: "/profitability-reports", meta: "Report" },
              ]}
            />
          </Panel>
        </>
      }
    >
      {tab === "overview" ? (
        <>
          <StatGrid className="lg:grid-cols-4">
            <StatCard label="Revenue" value={formatAED(revenue)} sub={`${invoices.length} invoices`} />
            <StatCard label="Cost" value={formatAED(cost)} tone="amber" sub="Direct + labour allocation" />
            <StatCard label="Gross profit" value={formatAED(profit)} tone="green" sub={`${margin}% margin`} />
            <StatCard label="Budget variance" value={formatAED(project.budget - cost)} tone="blue" sub={`${Math.round((cost / (project.budget || 1)) * 100)}% consumed`} />
          </StatGrid>
          <Panel title="Invoice revenue vs allocated cost">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#8a959a" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: "#9aa4a7" }} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
                  <Tooltip formatter={(value) => formatAED(Number(value))} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#0f766e" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="cost" name="Cost" fill="#c3d9d3" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel title="Project description">
            <p className="text-[11px] leading-relaxed text-slate-600">{project.description}</p>
          </Panel>
        </>
      ) : null}

      {tab === "workforce" ? (
        <>
          <StatGrid className="lg:grid-cols-3">
            <StatCard label="Workers" value={workers.length} sub="Assigned to project" />
            <StatCard label="Active assignments" value={assignments.filter((row) => row.status === "Active").length} tone="green" />
            <StatCard label="Labour cost allocation" value={formatAED(labourCost)} tone="amber" sub="35% payroll allocation" />
          </StatGrid>
          <Panel title="Assigned workforce">
            <div className="flex flex-col">
              {workers.slice(0, 20).map((worker) => (
                <Link key={worker.id} href={`/workers/${worker.id}`} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                  <span><strong className="text-slate-700">{getWorkerName(worker)}</strong><small className="ml-2 text-[9.5px] text-slate-400">{worker.code} · {worker.department}</small></span>
                  <StatusBadge status={worker.status} />
                </Link>
              ))}
            </div>
          </Panel>
        </>
      ) : null}

      {tab === "sites" ? (
        <Panel title="Project sites">
          <div className="flex flex-col">
            {sites.map((row) => (
              <Link key={row.id} href={`/sites/${row.id}`} className="flex items-center justify-between border-b border-slate-100 py-2 last:border-0">
                <span><strong className="block text-[11px] text-slate-700">{row.name}</strong><small className="text-[9.5px] text-slate-400">{row.code} · {row.location}, {row.emirate}</small></span>
                <span className="text-right"><small className="block text-[9.5px] text-slate-400">{row.headcount} headcount · {row.shift} shift</small><StatusBadge status={row.status} /></span>
              </Link>
            ))}
            {!sites.length ? <p className="py-2 text-[10.5px] text-slate-400">No sites linked.</p> : null}
          </div>
        </Panel>
      ) : null}

      {tab === "finance" ? (
        <>
          <Panel title="Invoice register">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-[11px]">
                <thead className="border-b border-slate-200 text-left text-[9px] uppercase tracking-wide text-slate-500">
                  <tr><th className="py-1.5">Invoice</th><th className="py-1.5">Date</th><th className="py-1.5 text-right">Total</th><th className="py-1.5 text-right">Paid</th><th className="py-1.5">Status</th></tr>
                </thead>
                <tbody>
                  {invoices.map((row) => (
                    <tr key={row.id} className="border-b border-slate-100">
                      <td className="py-1.5"><Link href={`/invoices/${row.id}`} className="text-teal-700 hover:underline">{row.invoiceNo}</Link></td>
                      <td className="py-1.5 tabular-nums text-slate-500">{formatDate(row.date)}</td>
                      <td className="py-1.5 text-right tabular-nums">{formatAED(row.total)}</td>
                      <td className="py-1.5 text-right tabular-nums">{formatAED(row.paid)}</td>
                      <td className="py-1.5"><StatusBadge status={row.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel title="Project costs">
            <div className="flex flex-col">
              {expenses.slice(0, 12).map((row) => (
                <div key={row.id} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                  <span><strong className="text-slate-700">{row.expenseNo}</strong><small className="ml-2 text-[9.5px] text-slate-400">{row.category} · {formatDate(row.date)}</small></span>
                  <span className="tabular-nums">{formatAED(row.amount)}</span>
                </div>
              ))}
              {!expenses.length ? <p className="py-2 text-[10.5px] text-slate-400">No expenses allocated to this project.</p> : null}
            </div>
          </Panel>
        </>
      ) : null}

      {tab === "contracts" ? (
        <Panel title="Contracts">
          <DataList rows={contracts.map((row) => ({ label: row.contractNo, value: <span>{formatAED(row.value)} · {row.status} · {row.paymentTerms}</span> }))} />
        </Panel>
      ) : null}
    </DetailLayout>
  );
}
