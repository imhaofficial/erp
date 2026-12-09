"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/erp/page-header";
import { Panel } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { DataTable, type Column } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { profitByClient, profitByProject } from "@/lib/metrics";
import { formatSAR, formatMonth } from "@/lib/ksa-data";

const COLORS = ["#0f766e", "#3f8f86", "#7fb3a9", "#c3d9d3", "#c99a3f", "#8b9ba3"];

export function ProfitabilityReportsView() {
  const store = useErp();
  const [view, setView] = useState<"project" | "client">("project");
  const [month, setMonth] = useState("all");

  const projects = store.items("projects");
  const clients = store.items("clients");
  const invoices = store.items("invoices");
  const expenses = store.items("expenses");
  const vendorBills = store.items("vendorBills");
  const payroll = store.items("payroll");
  const workers = store.items("workers");

  const data = { ...store.data, projects, clients, invoices, expenses, vendorBills, payroll, workers };
  const projectRows = useMemo(() => profitByProject(data), [data]);
  const clientRows = useMemo(() => profitByClient(data), [data]);

  const filteredProjects = projectRows.filter((row) =>
    month === "all" ? true : invoices.some((invoice) => invoice.projectId === row.project.id && invoice.date.startsWith(month)),
  );

  const totals = filteredProjects.reduce(
    (acc, row) => ({ revenue: acc.revenue + row.revenue, cost: acc.cost + row.cost, profit: acc.profit + row.profit }),
    { revenue: 0, cost: 0, profit: 0 },
  );

  const projectColumns: Column<(typeof projectRows)[number]>[] = [
    {
      key: "project",
      header: "Project",
      sortValue: (row) => row.project.name,
      render: (row) => (
        <Link href={`/projects/${row.project.id}`} className="block">
          <strong className="block text-[11px] text-slate-700">{row.project.name}</strong>
          <small className="text-[9.5px] text-slate-400">{row.project.code} · {clients.find((c) => c.id === row.project.clientId)?.name}</small>
        </Link>
      ),
    },
    { key: "revenue", header: "Revenue", align: "right", sortValue: (row) => row.revenue, render: (row) => <span className="tabular-nums">{formatSAR(row.revenue)}</span> },
    { key: "cost", header: "Cost", align: "right", sortValue: (row) => row.cost, render: (row) => <span className="tabular-nums text-slate-600">{formatSAR(row.cost)}</span> },
    { key: "profit", header: "Gross profit", align: "right", sortValue: (row) => row.profit, render: (row) => <span className="font-semibold tabular-nums">{formatSAR(row.profit)}</span> },
    { key: "margin", header: "Margin", align: "right", sortValue: (row) => row.margin, render: (row) => <span className={`tabular-nums text-[10.5px] font-semibold ${row.margin >= 20 ? "text-emerald-700" : row.margin >= 0 ? "text-amber-600" : "text-rose-600"}`}>{row.margin}%</span> },
    { key: "budget", header: "Budget usage", align: "right", sortValue: (row) => row.budgetUsage, render: (row) => (
      <span className="ml-auto block w-20">
        <span className="block h-1.5 w-full overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full ${row.budgetUsage > 100 ? "bg-rose-500" : "bg-teal-600"}`} style={{ width: `${Math.min(100, row.budgetUsage)}%` }} /></span>
        <span className="text-[9px] text-slate-400">{row.budgetUsage}%</span>
      </span>
    ) },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.project.status} /> },
  ];

  const clientColumns: Column<(typeof clientRows)[number]>[] = [
    { key: "client", header: "Client", sortValue: (row) => row.client.name, render: (row) => <Link href={`/clients/${row.client.id}`} className="text-[11px] text-slate-700 hover:text-teal-700">{row.client.name}</Link> },
    { key: "projects", header: "Projects", align: "right", render: (row) => <span className="tabular-nums">{row.projects}</span> },
    { key: "revenue", header: "Revenue", align: "right", sortValue: (row) => row.revenue, render: (row) => <span className="tabular-nums">{formatSAR(row.revenue)}</span> },
    { key: "cost", header: "Cost", align: "right", render: (row) => <span className="tabular-nums text-slate-600">{formatSAR(row.cost)}</span> },
    { key: "profit", header: "Profit", align: "right", sortValue: (row) => row.profit, render: (row) => <span className="font-semibold tabular-nums">{formatSAR(row.profit)}</span> },
    { key: "margin", header: "Margin", align: "right", sortValue: (row) => row.margin, render: (row) => <span className={`tabular-nums font-semibold ${row.margin >= 20 ? "text-emerald-700" : "text-amber-600"}`}>{row.margin}%</span> },
    { key: "outstanding", header: "Outstanding", align: "right", sortValue: (row) => row.outstanding, render: (row) => <span className="tabular-nums text-rose-600">{formatSAR(row.outstanding)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Profitability reports"
        eyebrow="Finance"
        description="Project and client profitability using invoiced revenue against direct expenses, labour allocation and vendor cost. Filter by periods to review margin trends."
        breadcrumbs={[{ label: "Finance" }, { label: "Profitability reports" }]}
        exportRows={(view === "project" ? filteredProjects.map((row) => ({ Project: row.project.name, Revenue: row.revenue, Cost: row.cost, Profit: row.profit, Margin: row.margin })) : clientRows.map((row) => ({ Client: row.client.name, Revenue: row.revenue, Cost: row.cost, Profit: row.profit, Margin: row.margin })))}
        exportName="nizam-profitability"
        actions={
          <>
            <div className="segmented-tabs">
              <button type="button" className={view === "project" ? "selected" : ""} onClick={() => setView("project")}>By project</button>
              <button type="button" className={view === "client" ? "selected" : ""} onClick={() => setView("client")}>By client</button>
            </div>
            <select aria-label="Period" className="erp-select h-8 text-[11px]" value={month} onChange={(event) => setMonth(event.target.value)}>
              <option value="all">All periods</option>
              {["2026-10", "2026-11", "2026-12"].map((value) => (
                <option key={value} value={value}>{formatMonth(value)}</option>
              ))}
            </select>
          </>
        }
      />

      <StatGrid className="mb-4">
        <StatCard label="Revenue analysed" value={formatSAR(totals.revenue)} sub={view === "project" ? `${filteredProjects.length} projects` : `${clientRows.length} clients`} />
        <StatCard label="Allocated cost" value={formatSAR(totals.cost)} tone="amber" sub="Direct + labour + vendor" />
        <StatCard label="Gross profit" value={formatSAR(totals.profit)} tone="green" sub={`${Math.round((totals.profit / (totals.revenue || 1)) * 100)}% blended margin`} />
        <StatCard label="Budget variance" value={formatSAR(projects.reduce((sum, row) => sum + (row.budget - row.actualCost), 0))} tone="blue" sub="Across portfolio" />
      </StatGrid>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Revenue vs cost by project" description="Top 8 projects">
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredProjects.slice(0, 8).map((row) => ({ name: row.project.code.slice(-3), revenue: Math.round(row.revenue), cost: Math.round(row.cost) }))} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#8a959a" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#9aa4a7" }} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
                <Tooltip formatter={(value) => formatSAR(Number(value))} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="revenue" name="Revenue" fill={COLORS[0]} radius={[3, 3, 0, 0]} />
                <Bar dataKey="cost" name="Cost" fill={COLORS[3]} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Margin distribution" description="Share of revenue by client">
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={clientRows.filter((row) => row.revenue > 0).sort((a, b) => b.revenue - a.revenue).slice(0, 6)} dataKey="revenue" nameKey="client" innerRadius={42} outerRadius={70} paddingAngle={2}>
                  {clientRows.slice(0, 6).map((entry, index) => (
                    <Cell key={entry.client.id} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatSAR(Number(value))} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-1">
            {clientRows.filter((row) => row.revenue > 0).sort((a, b) => b.revenue - a.revenue).slice(0, 5).map((row, index) => (
              <div key={row.client.id} className="flex items-center justify-between text-[10px] text-slate-600">
                <span className="flex items-center gap-1.5 max-w-[190px] truncate"><i className="legend-dot" style={{ background: COLORS[index % COLORS.length] }} />{row.client.name}</span>
                <strong className="tabular-nums">{formatSAR(row.revenue)}</strong>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <DataTable
        rows={view === "project" ? filteredProjects as unknown as Record<string, unknown>[] : clientRows as unknown as Record<string, unknown>[]}
        columns={(view === "project" ? projectColumns : clientColumns) as never}
        getRowId={(row: Record<string, unknown>) => view === "project" ? (row.project as { id: string }).id : (row.client as { id: string }).id}
        searchPlaceholder={view === "project" ? "Search project or client…" : "Search client…"}
        searchFields={(row: Record<string, unknown>) => view === "project" ? JSON.stringify((row.project as object)) : JSON.stringify((row.client as object))}
        defaultPageSize={20}
      />
    </div>
  );
}
