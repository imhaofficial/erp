"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/erp/page-header";
import { Panel } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { DataTable, type Column } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import {
  attendanceRate,
  billBalance,
  clientBalance,
  documentBucket,
  invoiceBalance,
  payableAgeing,
  receivableAgeing,
  revenueMetrics,
  vatSummary,
} from "@/lib/metrics";
import {
  daysUntil,
  formatAED,
  formatDate,
  formatMonth,
  formatNumber,
  getWorkerName,
} from "@/lib/uae-data";

const COLORS = ["#0f766e", "#3f8f86", "#7fb3a9", "#c3d9d3", "#c99a3f", "#8b9ba3"];

function BarPanel({ title, description, data, horizontal = false }: { title: string; description?: string; data: { name: string; value: number }[]; horizontal?: boolean }) {
  return (
    <Panel title={title} description={description}>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 4, right: 10, left: horizontal ? 10 : -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" vertical={horizontal} horizontal={!horizontal} />
            {horizontal ? (
              <>
                <XAxis type="number" tick={{ fontSize: 9, fill: "#9aa4a7" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={108} tick={{ fontSize: 9, fill: "#7c898e" }} axisLine={false} tickLine={false} />
              </>
            ) : (
              <>
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#7c898e" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#9aa4a7" }} axisLine={false} tickLine={false} />
              </>
            )}
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            <Bar dataKey="value" fill={COLORS[0]} radius={horizontal ? [0, 3, 3, 0] : [3, 3, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

function count(rows: string[]) {
  return Object.entries(rows.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {})).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

/* ───────────────────────── Workforce ───────────────────────── */
export function WorkforceReportsView() {
  const store = useErp();
  const workers = store.items("workers");
  const designations = store.items("designations");
  const projects = store.items("projects");
  const assignments = store.items("assignments");

  const byDepartment = count(workers.map((row) => row.department));
  const byDesignation = count(workers.map((row) => designations.find((d) => d.id === row.designationId)?.title ?? "Unknown")).slice(0, 10);
  const byNationality = count(workers.map((row) => row.nationality)).slice(0, 8);
  const byEmployment = count(workers.map((row) => row.employmentType));
  const byProject = projects.map((project) => ({ name: project.code.slice(-3), value: workers.filter((row) => row.projectId === project.id).length })).sort((a, b) => b.value - a.value);

  const columns: Column<(typeof workers)[number]>[] = [
    { key: "worker", header: "Worker", sortValue: (row) => getWorkerName(row), render: (row) => <Link href={`/workers/${row.id}`} className="block"><strong className="block text-[11px] text-slate-700">{getWorkerName(row)}</strong><small className="text-[9.5px] text-slate-400">{row.code}</small></Link> },
    { key: "designation", header: "Designation", render: (row) => <span className="text-[10px] text-slate-600">{designations.find((d) => d.id === row.designationId)?.title}</span> },
    { key: "dept", header: "Department", render: (row) => <span className="text-[10px] text-slate-500">{row.department}</span> },
    { key: "nationality", header: "Nationality", render: (row) => <span className="text-[10px] text-slate-500">{row.nationality}</span> },
    { key: "employment", header: "Employment", render: (row) => <span className="text-[10px] text-slate-500">{row.employmentType}</span> },
    { key: "project", header: "Project", render: (row) => <span className="block max-w-[160px] truncate text-[10px] text-slate-500">{projects.find((p) => p.id === row.projectId)?.name ?? "Unallocated"}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Workforce reports"
        eyebrow="Reports"
        description="Headcount, department and designation distribution, nationality mix and project allocation across the selected entity."
        breadcrumbs={[{ label: "Reports" }, { label: "Workforce" }]}
        exportRows={workers.map((row) => ({ Code: row.code, Name: getWorkerName(row), Department: row.department, Nationality: row.nationality, Employment: row.employmentType, Status: row.status }))}
        exportName="workforce-report"
      />
      <StatGrid className="mb-4">
        <StatCard label="Total workforce" value={workers.length} sub={`${workers.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Allocated" value={new Set(assignments.filter((row) => row.status === "Active").map((row) => row.workerId)).size} tone="green" sub="On active assignments" />
        <StatCard label="Departments" value={byDepartment.length} tone="blue" sub="Functional groups" />
        <StatCard label="Nationalities" value={new Set(workers.map((row) => row.nationality)).size} tone="violet" sub="Diverse workforce" />
      </StatGrid>
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarPanel title="Department distribution" description="Workers per department" data={byDepartment} horizontal />
        <BarPanel title="Designation distribution" description="Top designations by headcount" data={byDesignation} horizontal />
        <BarPanel title="Nationality distribution" description="Top nationalities" data={byNationality} />
        <BarPanel title="Project allocation" description="Workers per project" data={byProject} />
      </div>
      <Panel title="Employment type mix" className="mb-4">
        <div className="flex flex-wrap gap-4">
          {byEmployment.map((row) => (
            <div key={row.name} className="flex items-center gap-2 text-[10.5px] text-slate-600">
              <span className="grid size-7 place-items-center rounded-full bg-teal-50 text-[10px] font-semibold text-teal-700">{row.value}</span>
              {row.name}
            </div>
          ))}
        </div>
      </Panel>
      <DataTable rows={workers} columns={columns} getRowId={(row) => row.id} searchPlaceholder="Search worker…" searchFields={(row) => `${getWorkerName(row)} ${row.code} ${row.nationality} ${row.department}`} defaultPageSize={20} />
    </div>
  );
}

/* ───────────────────────── Attendance ───────────────────────── */
export function AttendanceReportsView() {
  const store = useErp();
  const attendance = store.items("attendance");
  const workers = store.items("workers");
  const sites = store.items("sites");
  const [month, setMonth] = useState("2026-11");

  const monthRows = attendance.filter((row) => row.date.startsWith(month));
  const byStatus = count(monthRows.map((row) => row.status));
  const bySite = sites.map((site) => ({ name: site.code, value: attendanceRate(attendance.filter((row) => row.siteId === site.id && row.date.startsWith(month))) })).filter((row) => row.value > 0).slice(0, 8);
  const late = monthRows.filter((row) => row.status === "Late");
  const absent = monthRows.filter((row) => row.status === "Absent");
  const overtime = monthRows.reduce((sum, row) => sum + row.overtimeHours, 0);

  const summary = workers
    .map((worker) => {
      const rows = monthRows.filter((row) => row.workerId === worker.id);
      return {
        worker,
        records: rows.length,
        present: rows.filter((row) => row.status === "Present").length,
        late: rows.filter((row) => row.status === "Late").length,
        absent: rows.filter((row) => row.status === "Absent").length,
        leave: rows.filter((row) => row.status === "Leave").length,
        overtime: rows.reduce((sum, row) => sum + row.overtimeHours, 0),
        rate: attendanceRate(rows),
      };
    })
    .filter((row) => row.records > 0);

  const columns: Column<(typeof summary)[number]>[] = [
    { key: "worker", header: "Worker", sortValue: (row) => getWorkerName(row.worker), render: (row) => <Link href={`/workers/${row.worker.id}?tab=attendance`} className="text-[11px] text-slate-700 hover:text-teal-700">{getWorkerName(row.worker)}</Link> },
    { key: "site", header: "Site", render: (row) => <span className="text-[10px] text-slate-500">{sites.find((s) => s.id === row.worker.siteId)?.name ?? "—"}</span> },
    { key: "present", header: "Present", align: "right", sortValue: (row) => row.present, render: (row) => <span className="tabular-nums text-emerald-700">{row.present}</span> },
    { key: "late", header: "Late", align: "right", sortValue: (row) => row.late, render: (row) => <span className="tabular-nums text-amber-600">{row.late}</span> },
    { key: "absent", header: "Absent", align: "right", sortValue: (row) => row.absent, render: (row) => <span className="tabular-nums text-rose-600">{row.absent}</span> },
    { key: "leave", header: "Leave", align: "right", sortValue: (row) => row.leave, render: (row) => <span className="tabular-nums text-slate-500">{row.leave}</span> },
    { key: "ot", header: "OT hrs", align: "right", sortValue: (row) => row.overtime, render: (row) => <span className="tabular-nums">{row.overtime}</span> },
    { key: "rate", header: "Attendance %", align: "right", sortValue: (row) => row.rate, render: (row) => <span className={`tabular-nums font-semibold ${row.rate >= 90 ? "text-emerald-700" : row.rate >= 75 ? "text-amber-600" : "text-rose-600"}`}>{row.rate}%</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Attendance reports"
        eyebrow="Reports"
        description="Daily and monthly attendance outcomes, absenteeism, late arrivals and overtime by worker and site."
        breadcrumbs={[{ label: "Reports" }, { label: "Attendance" }]}
        exportRows={summary.map((row) => ({ Worker: getWorkerName(row.worker), Present: row.present, Late: row.late, Absent: row.absent, OT: row.overtime, Rate: `${row.rate}%` }))}
        exportName={`attendance-report-${month}`}
        actions={
          <select aria-label="Month" className="erp-select h-8 text-[11px]" value={month} onChange={(event) => setMonth(event.target.value)}>
            {["2026-10", "2026-11", "2026-12"].map((value) => (<option key={value} value={value}>{formatMonth(value)}</option>))}
          </select>
        }
      />
      <StatGrid className="mb-4">
        <StatCard label="Records" value={formatNumber(monthRows.length)} sub={formatMonth(month)} />
        <StatCard label="Attendance rate" value={`${attendanceRate(monthRows)}%`} tone="green" sub="Present + late + half day" />
        <StatCard label="Absences" value={absent.length} tone="rose" sub={`${late.length} late arrivals`} />
        <StatCard label="Overtime hours" value={formatNumber(overtime)} tone="amber" sub="Certified this month" />
      </StatGrid>
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarPanel title="Attendance outcomes" description="Records by status" data={byStatus} />
        <BarPanel title="Attendance rate by site" description="Percentage present this month" data={bySite} />
      </div>
      <DataTable rows={summary} columns={columns} getRowId={(row) => row.worker.id} searchPlaceholder="Search worker or site…" searchFields={(row) => `${getWorkerName(row.worker)} ${sites.find((s) => s.id === row.worker.siteId)?.name}`} defaultPageSize={20} />
    </div>
  );
}

/* ───────────────────────── Payroll ───────────────────────── */
export function PayrollReportsView() {
  const store = useErp();
  const payroll = store.items("payroll");
  const workers = store.items("workers");
  const projects = store.items("projects");
  const [month, setMonth] = useState("2026-11");

  const rows = payroll.filter((row) => row.month === month);
  const byDept = Object.entries(rows.reduce<Record<string, number>>((acc, row) => {
    const dept = workers.find((w) => w.id === row.workerId)?.department ?? "Other";
    acc[dept] = (acc[dept] ?? 0) + row.netSalary;
    return acc;
  }, {})).map(([name, value]) => ({ name, value: Math.round(value) }));

  const byProject = projects.map((project) => ({
    name: project.code.slice(-3),
    value: Math.round(rows.filter((row) => workers.find((w) => w.id === row.workerId)?.projectId === project.id).reduce((sum, row) => sum + row.netSalary, 0)),
  })).filter((row) => row.value > 0);

  const columns: Column<(typeof rows)[number]>[] = [
    { key: "worker", header: "Worker", sortValue: (row) => getWorkerName(workers.find((w) => w.id === row.workerId)), render: (row) => <span className="text-[11px] text-slate-700">{getWorkerName(workers.find((w) => w.id === row.workerId))}</span> },
    { key: "basic", header: "Basic", align: "right", sortValue: (row) => row.basicSalary, render: (row) => <span className="tabular-nums">{formatNumber(row.basicSalary)}</span> },
    { key: "allow", header: "Allowances", align: "right", render: (row) => <span className="tabular-nums">{formatNumber(row.housingAllowance + row.transportAllowance + row.foodAllowance + row.siteAllowance)}</span> },
    { key: "ot", header: "Overtime", align: "right", sortValue: (row) => row.overtimeAmount, render: (row) => <span className="tabular-nums">{formatNumber(row.overtimeAmount)}</span> },
    { key: "ded", header: "Deductions", align: "right", sortValue: (row) => row.totalDeductions, render: (row) => <span className="tabular-nums text-rose-600">{formatNumber(row.totalDeductions)}</span> },
    { key: "net", header: "Net", align: "right", sortValue: (row) => row.netSalary, render: (row) => <span className="font-semibold tabular-nums">{formatNumber(row.netSalary)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  const totals = rows.reduce((acc, row) => ({
    gross: acc.gross + row.grossSalary,
    net: acc.net + row.netSalary,
    ot: acc.ot + row.overtimeAmount,
    ded: acc.ded + row.totalDeductions,
  }), { gross: 0, net: 0, ot: 0, ded: 0 });

  return (
    <div>
      <PageHeader
        title="Payroll reports"
        eyebrow="Reports"
        description="Salary cost, allowances, deductions and overtime by department and project for the selected payroll period."
        breadcrumbs={[{ label: "Reports" }, { label: "Payroll" }]}
        exportRows={rows.map((row) => ({ Worker: getWorkerName(workers.find((w) => w.id === row.workerId)), Gross: row.grossSalary, Deductions: row.totalDeductions, Net: row.netSalary }))}
        exportName={`payroll-report-${month}`}
        actions={<select aria-label="Month" className="erp-select h-8 text-[11px]" value={month} onChange={(event) => setMonth(event.target.value)}>{["2026-10", "2026-11", "2026-12"].map((value) => (<option key={value} value={value}>{formatMonth(value)}</option>))}</select>}
      />
      <StatGrid className="mb-4">
        <StatCard label="Gross payroll" value={formatAED(totals.gross)} sub={`${rows.length} workers`} />
        <StatCard label="Overtime cost" value={formatAED(totals.ot)} tone="amber" sub="Overtime component" />
        <StatCard label="Deductions" value={formatAED(totals.ded)} tone="rose" sub="Absence, advances, other" />
        <StatCard label="Net payable" value={formatAED(totals.net)} tone="green" sub="After deductions" />
      </StatGrid>
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarPanel title="Net pay by department" data={byDept} horizontal />
        <BarPanel title="Net pay by project" data={byProject} />
      </div>
      <DataTable rows={rows} columns={columns} getRowId={(row) => row.id} searchPlaceholder="Search worker…" searchFields={(row) => getWorkerName(workers.find((w) => w.id === row.workerId))} defaultPageSize={20} />
    </div>
  );
}

/* ───────────────────────── Clients ───────────────────────── */
export function ClientReportsView() {
  const store = useErp();
  const clients = store.items("clients");
  const projects = store.items("projects");
  const invoices = store.items("invoices");

  const rows = clients.map((client) => {
    const clientInvoices = invoices.filter((row) => row.clientId === client.id);
    return {
      client,
      projects: projects.filter((row) => row.clientId === client.id).length,
      revenue: clientInvoices.reduce((sum, row) => sum + row.total, 0),
      outstanding: clientBalance(store.data, client.id),
      invoices: clientInvoices.length,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  const columns: Column<(typeof rows)[number]>[] = [
    { key: "client", header: "Client", sortValue: (row) => row.client.name, render: (row) => <Link href={`/clients/${row.client.id}`} className="block"><strong className="block text-[11px] text-slate-700">{row.client.name}</strong><small className="text-[9.5px] text-slate-400">{row.client.classification} · {row.client.emirate}</small></Link> },
    { key: "projects", header: "Projects", align: "right", sortValue: (row) => row.projects, render: (row) => <span className="tabular-nums">{row.projects}</span> },
    { key: "invoices", header: "Invoices", align: "right", render: (row) => <span className="tabular-nums">{row.invoices}</span> },
    { key: "revenue", header: "Revenue", align: "right", sortValue: (row) => row.revenue, render: (row) => <span className="font-semibold tabular-nums">{formatAED(row.revenue)}</span> },
    { key: "outstanding", header: "Outstanding", align: "right", sortValue: (row) => row.outstanding, render: (row) => <span className="tabular-nums text-rose-600">{formatAED(row.outstanding)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.client.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Client reports"
        eyebrow="Reports"
        description="Client directory analytics: active accounts, revenue contribution, project distribution and outstanding balances."
        breadcrumbs={[{ label: "Reports" }, { label: "Clients" }]}
        exportRows={rows.map((row) => ({ Client: row.client.name, Projects: row.projects, Revenue: row.revenue, Outstanding: row.outstanding }))}
        exportName="client-report"
      />
      <StatGrid className="mb-4">
        <StatCard label="Clients" value={clients.length} sub={`${clients.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Revenue" value={formatAED(rows.reduce((sum, row) => sum + row.revenue, 0))} tone="green" sub="Across all clients" />
        <StatCard label="Outstanding" value={formatAED(rows.reduce((sum, row) => sum + row.outstanding, 0))} tone="rose" sub="Receivable balance" />
        <StatCard label="Avg projects / client" value={(rows.reduce((sum, row) => sum + row.projects, 0) / (clients.length || 1)).toFixed(1)} tone="blue" sub="Project density" />
      </StatGrid>
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarPanel title="Top clients by revenue" data={rows.slice(0, 8).map((row) => ({ name: row.client.name.split(" ")[0], value: Math.round(row.revenue) }))} />
        <BarPanel title="Project distribution" data={rows.slice(0, 8).map((row) => ({ name: row.client.name.split(" ")[0], value: row.projects }))} />
      </div>
      <DataTable rows={rows} columns={columns} getRowId={(row) => row.client.id} searchPlaceholder="Search client…" searchFields={(row) => `${row.client.name} ${row.client.emirate}`} defaultPageSize={20} />
    </div>
  );
}

/* ───────────────────────── Revenue ───────────────────────── */
export function RevenueReportsView() {
  const store = useErp();
  const invoices = store.items("invoices");
  const receipts = store.items("receipts");
  const clients = store.items("clients");
  const projects = store.items("projects");
  const creditNotes = store.items("creditNotes");
  const [month, setMonth] = useState("all");

  const filtered = month === "all" ? invoices : invoices.filter((row) => row.date.startsWith(month));
  const rev = revenueMetrics({ ...store.data, invoices: filtered, receipts, creditNotes });
  const vat = vatSummary({ ...store.data, invoices: filtered, creditNotes, vendorBills: store.items("vendorBills"), expenses: store.items("expenses") });

  const byMonth = count(invoices.map((row) => row.date.slice(0, 7)))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((row) => ({ name: formatMonth(row.name).slice(0, 3), value: Math.round(invoices.filter((r) => r.date.startsWith(row.name)).reduce((s, r) => s + r.total, 0)) }));

  const byClient = clients.map((client) => ({ name: client.name.split(" ").slice(0, 2).join(" "), value: Math.round(filtered.filter((row) => row.clientId === client.id).reduce((sum, row) => sum + row.total, 0)) })).filter((row) => row.value > 0).sort((a, b) => b.value - a.value).slice(0, 8);

  const columns: Column<(typeof invoices)[number]>[] = [
    { key: "invoice", header: "Invoice", sortValue: (row) => row.invoiceNo, render: (row) => <Link href={`/invoices/${row.id}`} className="text-[11px] text-teal-700 hover:underline">{row.invoiceNo}</Link> },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[180px] truncate text-[10px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name}</span> },
    { key: "project", header: "Project", render: (row) => <span className="block max-w-[150px] truncate text-[10px] text-slate-500">{projects.find((p) => p.id === row.projectId)?.name ?? "—"}</span> },
    { key: "date", header: "Date", sortValue: (row) => row.date, render: (row) => <span className="tabular-nums text-[10px]">{formatDate(row.date)}</span> },
    { key: "subtotal", header: "Net", align: "right", sortValue: (row) => row.subtotal, render: (row) => <span className="tabular-nums">{formatAED(row.subtotal)}</span> },
    { key: "vat", header: "VAT", align: "right", render: (row) => <span className="tabular-nums text-slate-500">{formatAED(row.vat)}</span> },
    { key: "total", header: "Total", align: "right", sortValue: (row) => row.total, render: (row) => <span className="font-semibold tabular-nums">{formatAED(row.total)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Revenue reports"
        eyebrow="Reports"
        description="Invoiced revenue by month, client and project with collection performance and output VAT."
        breadcrumbs={[{ label: "Reports" }, { label: "Revenue" }]}
        exportRows={filtered.map((row) => ({ Invoice: row.invoiceNo, Client: clients.find((c) => c.id === row.clientId)?.name, Total: row.total, Status: row.status }))}
        exportName="revenue-report"
        actions={<select aria-label="Period" className="erp-select h-8 text-[11px]" value={month} onChange={(event) => setMonth(event.target.value)}><option value="all">All periods</option>{["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"].map((value) => (<option key={value} value={value}>{formatMonth(value)}</option>))}</select>}
      />
      <StatGrid className="mb-4">
        <StatCard label="Invoiced" value={formatAED(rev.invoiced)} sub={`${filtered.length} invoices`} />
        <StatCard label="Credited" value={formatAED(rev.credited)} tone="rose" sub="Credit notes issued" />
        <StatCard label="Collected" value={formatAED(rev.collected)} tone="green" sub={`${Math.round((rev.collected / (rev.invoiced || 1)) * 100)}% collection`} />
        <StatCard label="Output VAT" value={formatAED(vat.output)} tone="violet" sub="5% standard rate" />
      </StatGrid>
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarPanel title="Revenue by month" data={byMonth} />
        <BarPanel title="Revenue by client" data={byClient} horizontal />
      </div>
      <DataTable rows={filtered} columns={columns} getRowId={(row) => row.id} searchPlaceholder="Search invoice or client…" searchFields={(row) => `${row.invoiceNo} ${clients.find((c) => c.id === row.clientId)?.name}`} defaultPageSize={20} />
    </div>
  );
}

/* ───────────────────────── Outstanding ───────────────────────── */
export function OutstandingReportsView() {
  const store = useErp();
  const invoices = store.items("invoices");
  const bills = store.items("vendorBills");
  const clients = store.items("clients");
  const vendors = store.items("vendors");

  const receivable = receivableAgeing(invoices);
  const payable = payableAgeing(bills);
  const [tab, setTab] = useState<"receivable" | "payable">("receivable");

  const invoiceColumns: Column<(typeof invoices)[number]>[] = [
    { key: "invoice", header: "Invoice", sortValue: (row) => row.invoiceNo, render: (row) => <Link href={`/invoices/${row.id}`} className="text-[11px] text-teal-700 hover:underline">{row.invoiceNo}</Link> },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[180px] truncate text-[10px] text-slate-600">{clients.find((c) => c.id === row.clientId)?.name}</span> },
    { key: "due", header: "Due date", sortValue: (row) => row.dueDate, render: (row) => <span className="tabular-nums text-[10px]">{formatDate(row.dueDate)}</span> },
    { key: "total", header: "Invoice", align: "right", render: (row) => <span className="tabular-nums">{formatAED(row.total)}</span> },
    { key: "paid", header: "Paid", align: "right", render: (row) => <span className="tabular-nums text-emerald-700">{formatAED(row.paid)}</span> },
    { key: "balance", header: "Balance", align: "right", sortValue: (row) => invoiceBalance(row), render: (row) => <span className="font-semibold tabular-nums">{formatAED(invoiceBalance(row))}</span> },
    { key: "age", header: "Ageing", align: "right", sortValue: (row) => daysUntil(row.dueDate), render: (row) => { const days = -daysUntil(row.dueDate); return <span className={`tabular-nums text-[10px] ${days > 0 ? "font-semibold text-rose-600" : "text-slate-500"}`}>{days > 0 ? `${days}d overdue` : "Current"}</span>; } },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  const billColumns: Column<(typeof bills)[number]>[] = [
    { key: "bill", header: "Bill", sortValue: (row) => row.billNo, render: (row) => <Link href={`/vendor-bills/${row.id}`} className="text-[11px] text-teal-700 hover:underline">{row.billNo}</Link> },
    { key: "vendor", header: "Vendor", render: (row) => <span className="block max-w-[180px] truncate text-[10px] text-slate-600">{vendors.find((v) => v.id === row.vendorId)?.name}</span> },
    { key: "due", header: "Due date", sortValue: (row) => row.dueDate, render: (row) => <span className="tabular-nums text-[10px]">{formatDate(row.dueDate)}</span> },
    { key: "total", header: "Bill", align: "right", render: (row) => <span className="tabular-nums">{formatAED(row.total)}</span> },
    { key: "paid", header: "Paid", align: "right", render: (row) => <span className="tabular-nums text-emerald-700">{formatAED(row.paid)}</span> },
    { key: "balance", header: "Balance", align: "right", sortValue: (row) => billBalance(row), render: (row) => <span className="font-semibold tabular-nums">{formatAED(billBalance(row))}</span> },
    { key: "age", header: "Ageing", align: "right", sortValue: (row) => daysUntil(row.dueDate), render: (row) => { const days = -daysUntil(row.dueDate); return <span className={`tabular-nums text-[10px] ${days > 0 ? "font-semibold text-rose-600" : "text-slate-500"}`}>{days > 0 ? `${days}d overdue` : "Current"}</span>; } },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  const buckets = tab === "receivable" ? receivable : payable;

  return (
    <div>
      <PageHeader
        title="Outstanding reports"
        eyebrow="Reports"
        description="Accounts receivable and payable ageing with open, partially paid and overdue balances. Buckets follow standard 30-day ageing periods."
        breadcrumbs={[{ label: "Reports" }, { label: "Outstanding" }]}
        exportRows={(tab === "receivable" ? invoices : bills).map((row) => ({ Ref: "invoiceNo" in row ? row.invoiceNo : row.billNo, Total: row.total, Paid: row.paid, Balance: "invoiceNo" in row ? invoiceBalance(row) : billBalance(row) }))}
        exportName={`outstanding-${tab}`}
        actions={
          <div className="segmented-tabs">
            <button type="button" className={tab === "receivable" ? "selected" : ""} onClick={() => setTab("receivable")}>Receivables</button>
            <button type="button" className={tab === "payable" ? "selected" : ""} onClick={() => setTab("payable")}>Payables</button>
          </div>
        }
      />
      <StatGrid className="mb-4">
        <StatCard label={tab === "receivable" ? "Total receivable" : "Total payable"} value={formatAED(buckets.reduce((sum, row) => sum + row.amount, 0))} sub={`${buckets.reduce((sum, row) => sum + row.count, 0)} open documents`} />
        <StatCard label="Current" value={formatAED(buckets[0].amount)} tone="green" sub="Not yet due" />
        <StatCard label="31–60 days" value={formatAED(buckets[2].amount + buckets[3].amount)} tone="amber" sub="Escalation required" />
        <StatCard label="90+ days" value={formatAED(buckets[4].amount)} tone="rose" sub="Provision review" />
      </StatGrid>
      <Panel title={tab === "receivable" ? "Receivable ageing" : "Payable ageing"} className="mb-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {buckets.map((row, index) => (
            <div key={row.label} className="rounded-md border border-slate-200 p-2">
              <span className="block text-[9px] uppercase tracking-wide text-slate-400">{row.label}</span>
              <strong className="mt-1 block text-[12px] tabular-nums text-slate-800">{formatAED(row.amount)}</strong>
              <span className="text-[9px] text-slate-400">{row.count} documents</span>
              <span className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-slate-100">
                <span className="block h-full rounded-full" style={{ width: `${Math.min(100, Math.round((row.amount / Math.max(1, buckets.reduce((sum, item) => sum + item.amount, 0))) * 100))}%`, background: COLORS[index] }} />
              </span>
            </div>
          ))}
        </div>
      </Panel>
      {tab === "receivable" ? (
        <DataTable rows={invoices.filter((row) => invoiceBalance(row) > 0)} columns={invoiceColumns} getRowId={(row) => row.id} searchPlaceholder="Search invoice or client…" searchFields={(row) => `${row.invoiceNo} ${clients.find((c) => c.id === row.clientId)?.name}`} defaultPageSize={20} />
      ) : (
        <DataTable rows={bills.filter((row) => billBalance(row) > 0)} columns={billColumns} getRowId={(row) => row.id} searchPlaceholder="Search bill or vendor…" searchFields={(row) => `${row.billNo} ${vendors.find((v) => v.id === row.vendorId)?.name}`} defaultPageSize={20} />
      )}
    </div>
  );
}

/* ───────────────────────── Document expiry ───────────────────────── */
export function DocumentExpiryReportsView() {
  const store = useErp();
  const documents = store.items("workerDocuments");
  const workers = store.items("workers");
  const [expiryWindow, setExpiryWindow] = useState<"all" | "Expired" | "7 days" | "30 days" | "60 days">("all");

  const rows = documents
    .filter((row) => (expiryWindow === "all" ? true : documentBucket(row) === expiryWindow))
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  const buckets = ["Expired", "7 days", "30 days", "60 days", "Valid"] as const;
  const alertWindows: ("Expired" | "7 days" | "30 days" | "60 days")[] = ["Expired", "7 days", "30 days", "60 days"];

  const columns: Column<(typeof documents)[number]>[] = [
    { key: "worker", header: "Worker", sortValue: (row) => getWorkerName(workers.find((w) => w.id === row.workerId)), render: (row) => <Link href={`/workers/${row.workerId}?tab=documents`} className="block"><strong className="block text-[11px] text-slate-700">{getWorkerName(workers.find((w) => w.id === row.workerId))}</strong><small className="text-[9.5px] text-slate-400">{workers.find((w) => w.id === row.workerId)?.code}</small></Link> },
    { key: "type", header: "Document", sortValue: (row) => row.type, render: (row) => <span className="text-[10.5px] text-slate-600">{row.type}</span> },
    { key: "number", header: "Number", render: (row) => <span className="text-[9.5px] tabular-nums text-slate-500">{row.number}</span> },
    { key: "expiry", header: "Expiry", sortValue: (row) => row.expiryDate, render: (row) => <span className="tabular-nums text-[10px]">{formatDate(row.expiryDate)}</span> },
    { key: "days", header: "Days left", align: "right", sortValue: (row) => daysUntil(row.expiryDate), render: (row) => { const days = daysUntil(row.expiryDate); return <span className={`tabular-nums text-[10px] ${days < 0 ? "font-semibold text-rose-600" : days <= 30 ? "font-semibold text-amber-600" : "text-slate-500"}`}>{days}</span>; } },
    { key: "window", header: "Renewal window", render: (row) => <StatusBadge status={documentBucket(row)} /> },
    { key: "status", header: "Verification", render: (row) => <StatusBadge status={row.status} /> },
    { key: "verified", header: "Renewal status", render: (row) => <span className="text-[10px] text-slate-500">{row.verifiedBy ? "Verified" : "Pending renewal"}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Document expiry reports"
        eyebrow="Reports"
        description="Expired documents and renewals due within 7, 30 and 60 days. Use this view to prioritise HR follow-up before visa penalties apply."
        breadcrumbs={[{ label: "Reports" }, { label: "Document expiry" }]}
        exportRows={rows.map((row) => ({ Worker: getWorkerName(workers.find((w) => w.id === row.workerId)), Document: row.type, Expiry: row.expiryDate, Status: row.status }))}
        exportName="document-expiry-report"
      />
      <StatGrid className="mb-4">
        {alertWindows.map((bucket, index) => (
          <StatCard
            key={bucket}
            label={bucket === "Expired" ? "Expired" : `Expiring ≤ ${bucket.replace(" days", "")} days`}
            value={documents.filter((row) => documentBucket(row) === bucket).length}
            tone={index === 0 ? "rose" : index === 1 ? "rose" : index === 2 ? "amber" : "blue"}
            sub={bucket === "Expired" ? "Immediate action" : "Renewal follow-up"}
            onClick={() => setExpiryWindow(bucket)}
          />
        ))}
      </StatGrid>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="segmented-tabs">
          <button type="button" className={expiryWindow === "all" ? "selected" : ""} onClick={() => setExpiryWindow("all")}>All documents</button>
          {alertWindows.map((bucket) => (
            <button key={bucket} type="button" className={expiryWindow === bucket ? "selected" : ""} onClick={() => setExpiryWindow(bucket)}>{bucket}</button>
          ))}
        </div>
      </div>
      <DataTable rows={rows} columns={columns} getRowId={(row) => row.id} searchPlaceholder="Search worker or document…" searchFields={(row) => `${getWorkerName(workers.find((w) => w.id === row.workerId))} ${row.type} ${row.number}`} defaultPageSize={20} />
    </div>
  );
}
