"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Banknote,
  BriefcaseBusiness,
  Building2,
  CalendarCheck2,
  CircleAlert,
  ClipboardCheck,
  FileArchive,
  HandCoins,
  Receipt,
  Truck,
  UsersRound,
  WalletCards,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { Panel, PanelLink } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import {
  attendanceRate,
  billBalance,
  documentBucket,
  invoiceBalance,
  payableMetrics,
  payrollMetrics,
  profitByProject,
  revenueMetrics,
  workforceMetrics,
} from "@/lib/metrics";
import {
  formatSAR,
  formatDate,
  formatDateTime,
  formatMonth,
  formatNumber,
  formatMonth as monthLabel,
  getWorkerName,
} from "@/lib/ksa-data";

const CHART = ["#0f766e", "#3f8f86", "#7fb3a9", "#c3d9d3", "#c99a3f", "#8b9ba3"];

export function DashboardView() {
  const store = useErp();
  const [period, setPeriod] = useState("90");

  const workers = store.items("workers");
  const projects = store.items("projects");
  const clients = store.items("clients");
  const invoices = store.items("invoices");
  const expenses = store.items("expenses");
  const vendorBills = store.items("vendorBills");
  const attendance = store.items("attendance");
  const documents = store.items("workerDocuments");
  const timesheets = store.items("timesheets");
  const receipts = store.items("receipts");
  const notifications = store.items("notifications");
  const auditLogs = store.items("auditLogs");
  const payroll = store.items("payroll");
  const assignments = store.items("assignments");

  const wf = workforceMetrics({ ...store.data, workers, assignments, sites: store.items("sites") });
  const rev = revenueMetrics({ ...store.data, invoices, receipts });
  const pay = payrollMetrics({ ...store.data, payroll });
  const payable = payableMetrics({ ...store.data, vendorBills, vendorPayments: store.items("vendorPayments") });
  const attendanceToday = attendance.filter((row) => row.date === "2026-12-08");
  const todayRate = attendanceRate(attendanceToday);
  const expiring = documents.filter((doc) => {
    const bucket = documentBucket(doc);
    return bucket === "Expired" || bucket === "7 days" || bucket === "30 days";
  });
  const pendingTimesheets = timesheets.filter((row) => row.status === "Submitted");
  const profitRows = profitByProject({ ...store.data, workers, invoices, expenses, vendorBills, payroll, projects, clients });

  const monthly = useMemo(() => {
    const months = ["2026-09", "2026-10", "2026-11", "2026-12"];
    return months.map((month) => {
      const revenue = invoices
        .filter((row) => row.date.startsWith(month))
        .reduce((sum, row) => sum + row.total, 0);
      const cost =
        expenses.filter((row) => row.date.startsWith(month)).reduce((sum, row) => sum + row.amount, 0) +
        vendorBills.filter((row) => row.billDate.startsWith(month)).reduce((sum, row) => sum + row.total, 0) +
        payroll
          .filter((row) => row.month === month)
          .reduce((sum, row) => sum + row.grossSalary * 0.4, 0);
      return {
        month: formatMonth(month).slice(0, 3),
        revenue: Math.round(revenue),
        cost: Math.round(cost),
        profit: Math.round(revenue - cost),
        collected: Math.round(
          receipts.filter((row) => row.date.startsWith(month)).reduce((sum, row) => sum + row.amount, 0),
        ),
      };
    });
  }, [invoices, expenses, vendorBills, payroll, receipts]);

  const workforceMix = useMemo(() => {
    const groups = new Map<string, number>();
    workers.forEach((worker) => {
      const assignment = assignments.find((row) => row.workerId === worker.id && row.status === "Active");
      const project = projects.find((row) => row.id === assignment?.projectId);
      const key = project?.name ?? "Unallocated";
      groups.set(key, (groups.get(key) ?? 0) + 1);
    });
    return [...groups.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value]) => ({ name, value }));
  }, [workers, assignments, projects]);

  const attendanceTrend = useMemo(() => {
    const days = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08"];
    return days.map((day) => {
      const rows = attendance.filter((row) => row.date === day);
      return {
        day: day.slice(8),
        present: rows.filter((row) => row.status === "Present" || row.status === "Late").length,
        absent: rows.filter((row) => row.status === "Absent").length,
        leave: rows.filter((row) => row.status === "Leave").length,
      };
    });
  }, [attendance]);

  const recentInvoices = [...invoices].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const recentActivity = [...auditLogs].slice(0, 7);
  const topProjects = [...profitRows].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const unread = notifications.filter((row) => !row.read);

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Riyadh operations control centre"
        description="Live prototype view of workforce deployment, certified revenue, payroll readiness and compliance exposure across the selected Saudi entity. All figures derive from the shared mock dataset."
        actions={
          <>
            <select
              aria-label="Reporting period"
              className="erp-select h-8 text-[11px]"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="180">Last 6 months</option>
            </select>
            <Button size="sm" render={<Link href="/financial-overview" />}>
              Financial overview
            </Button>
          </>
        }
      />

      <StatGrid className="mb-4 lg:grid-cols-4">
        <StatCard label="Total workforce" value={formatNumber(wf.total)} sub={`${wf.allocated} currently allocated`} icon={<UsersRound />} trend={{ value: "+6 this month" }} onClick={() => store.notify("Opening workers module")} />
        <StatCard label="Active workers" value={formatNumber(wf.active)} sub={`${wf.onLeave} on leave · ${wf.inactive} inactive`} icon={<CalendarCheck2 />} tone="green" />
        <StatCard label="Active projects" value={formatNumber(projects.filter((row) => row.status === "Active").length)} sub={`${store.items("sites").filter((s) => s.status === "Active").length} active sites`} icon={<BriefcaseBusiness />} tone="blue" />
        <StatCard label="Active clients" value={formatNumber(clients.filter((row) => row.status === "Active").length)} sub={`${clients.length} in directory`} icon={<Building2 />} tone="violet" />
      </StatGrid>

      <StatGrid className="mb-4">
        <StatCard label="Invoiced (90 days)" value={formatSAR(rev.invoiced)} sub={`${rev.invoices.length} tax invoices issued`} icon={<Receipt />} tone="teal" />
        <StatCard label="Collected" value={formatSAR(rev.collected)} sub={`${Math.round((rev.collected / (rev.invoiced || 1)) * 100)}% collection rate`} icon={<Banknote />} tone="green" trend={{ value: "+12.4%" }} />
        <StatCard label="Receivables outstanding" value={formatSAR(rev.outstanding)} sub={`${formatSAR(rev.overdue)} overdue`} icon={<CircleAlert />} tone="amber" />
        <StatCard label="Payables outstanding" value={formatSAR(payable.payable)} sub={`${vendorBills.filter((b) => billBalance(b) > 0).length} open vendor bills`} icon={<Truck />} tone="rose" />
      </StatGrid>

      <StatGrid className="mb-5">
        <StatCard label="Payroll · Nov 2026" value={formatSAR(pay.net)} sub={`${pay.rows.length} workers · ${pay.paid} paid`} icon={<WalletCards />} tone="teal" />
        <StatCard label="Attendance today" value={`${todayRate}%`} sub={`${attendanceToday.filter((r) => r.status === "Present").length} present of ${attendanceToday.length}`} icon={<CalendarCheck2 />} tone="blue" />
        <StatCard label="Timesheets awaiting approval" value={formatNumber(pendingTimesheets.length)} sub="Operations review queue" icon={<ClipboardCheck />} tone="amber" />
        <StatCard label="Compliance alerts" value={formatNumber(expiring.length)} sub="Expired or expiring within 30 days" icon={<FileArchive />} tone="rose" />
      </StatGrid>

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel
          title="Revenue, cost and collections"
          description="Invoiced revenue against operating cost and cash collected"
          action={<span className="chart-note">SAR · Sep–Dec 2026</span>}
        >
          <div className="h-[248px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#7c898e" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#9aa4a7" }} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
                <Tooltip formatter={(value) => formatSAR(Number(value))} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="revenue" name="Revenue" fill={CHART[0]} radius={[3, 3, 0, 0]} />
                <Bar dataKey="cost" name="Cost" fill={CHART[3]} radius={[3, 3, 0, 0]} />
                <Bar dataKey="collected" name="Collected" fill={CHART[4]} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footer mt-2">
            <span>Gross margin<span><strong>{Math.round(((monthly.reduce((s, m) => s + m.profit, 0)) / (monthly.reduce((s, m) => s + m.revenue, 0) || 1)) * 100)}%</strong></span></span>
            <span>Collection efficiency<span><strong>{Math.round((rev.collected / (rev.invoiced || 1)) * 100)}%</strong></span></span>
            <span>VAT variance<span><strong>Normal</strong></span></span>
          </div>
        </Panel>

        <Panel title="Workforce allocation" description="Active deployment by project" action={<PanelLink href="/assignments">Assignments</PanelLink>}>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={workforceMix} dataKey="value" nameKey="name" innerRadius={42} outerRadius={72} paddingAngle={2}>
                  {workforceMix.map((entry, index) => (
                    <Cell key={entry.name} fill={CHART[index % CHART.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-1">
            {workforceMix.map((row, index) => (
              <div key={row.name} className="flex items-center justify-between text-[10px] text-slate-600">
                <span className="flex items-center gap-1.5 truncate">
                  <i className="legend-dot" style={{ background: CHART[index % CHART.length] }} />
                  <span className="max-w-[170px] truncate">{row.name}</span>
                </span>
                <strong>{row.value}</strong>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title="Attendance this week" description="Present, absent and approved leave by day" action={<PanelLink href="/attendance">Register</PanelLink>}>
          <div className="h-[170px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceTrend} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 9, fill: "#8a959a" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#9aa4a7" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Area type="monotone" dataKey="present" name="Present" stroke={CHART[0]} fill={CHART[0]} fillOpacity={0.18} />
                <Area type="monotone" dataKey="absent" name="Absent" stroke={CHART[4]} fill={CHART[4]} fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Payroll readiness" description={`Run for ${monthLabel("2026-11")}`} action={<PanelLink href="/payroll">Payroll</PanelLink>}>
          <div className="flex flex-col gap-2">
            {[
              { label: "Gross pay", value: formatSAR(pay.gross) },
              { label: "Allowances", value: formatSAR(pay.allowances) },
              { label: "Overtime", value: formatSAR(pay.overtime) },
              { label: "Deductions", value: formatSAR(pay.deductions) },
              { label: "Net payable", value: formatSAR(pay.net) },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between border-b border-dashed border-slate-100 pb-1 text-[10.5px]">
                <span className="text-slate-500">{row.label}</span>
                <span className="font-semibold tabular-nums text-slate-700">{row.value}</span>
              </div>
            ))}
            <div className="mt-1 flex items-center justify-between text-[10px]">
              <span className="text-slate-500">WPS file status</span>
              <StatusBadge status={pay.pending > 0 ? "Pending" : "Confirmed"} />
            </div>
          </div>
        </Panel>
        <Panel title="Compliance watchlist" description="Documents expired or expiring within 30 days" action={<PanelLink href="/document-expiry-reports">Full report</PanelLink>}>
          <div className="flex flex-col">
            {expiring.slice(0, 6).map((doc) => {
              const worker = workers.find((row) => row.id === doc.workerId);
              return (
                <Link key={doc.id} href={`/workers/${doc.workerId}?tab=documents`} className="flex items-center justify-between gap-2 border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                  <span className="min-w-0">
                    <strong className="block truncate text-[10.5px] font-medium text-slate-700">{getWorkerName(worker)}</strong>
                    <small className="text-[9.5px] text-slate-400">{doc.type} · {formatDate(doc.expiryDate)}</small>
                  </span>
                  <StatusBadge status={documentBucket(doc) === "Expired" ? "Expired" : "Expiring soon"} />
                </Link>
              );
            })}
            {expiring.length === 0 ? <p className="py-4 text-[10.5px] text-slate-400">No compliance alerts. All documents are valid.</p> : null}
          </div>
        </Panel>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel title="Project performance" description="Revenue, certified cost and margin by project" action={<PanelLink href="/profitability-reports">Profitability</PanelLink>}>
          <div className="flex flex-col">
            {topProjects.map((row) => (
              <Link key={row.project.id} href={`/projects/${row.project.id}`} className="flex items-center gap-3 border-b border-slate-100 py-2 last:border-0 hover:bg-slate-50/60">
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-teal-50 text-[9px] font-bold text-teal-700">
                  {row.project.code.slice(-3)}
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-[11px] font-medium text-slate-700">{row.project.name}</strong>
                  <small className="text-[9.5px] text-slate-400">{row.project.status} · {row.project.progress}% complete</small>
                </span>
                <span className="hidden w-24 sm:block">
                  <span className="block h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <span className="block h-full rounded-full bg-teal-600" style={{ width: `${Math.min(100, row.budgetUsage)}%` }} />
                  </span>
                </span>
                <span className="w-20 text-right text-[10.5px] font-semibold tabular-nums text-slate-700">{formatSAR(row.revenue)}</span>
                <span className={`w-12 text-right text-[10.5px] font-semibold tabular-nums ${row.margin >= 20 ? "text-emerald-700" : "text-amber-700"}`}>{row.margin}%</span>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel title="Recent invoices" description="Latest issued tax invoices" action={<PanelLink href="/invoices">All invoices</PanelLink>}>
          <div className="flex flex-col">
            {recentInvoices.map((invoice) => (
              <Link key={invoice.id} href={`/invoices/${invoice.id}`} className="flex items-center justify-between gap-2 border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                <span className="min-w-0">
                  <strong className="block text-[10.5px] font-medium text-slate-700">{invoice.invoiceNo}</strong>
                  <small className="block truncate text-[9.5px] text-slate-400">{clients.find((c) => c.id === invoice.clientId)?.name}</small>
                </span>
                <span className="shrink-0 text-right">
                  <strong className="block tabular-nums text-slate-700">{formatSAR(invoice.total)}</strong>
                  <StatusBadge status={invoice.status} className="mt-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Recent activity" description="Latest audited actions in this workspace" action={<PanelLink href="/audit-logs">Audit trail</PanelLink>}>
          <div className="flex flex-col">
            {recentActivity.map((row) => (
              <div key={row.id} className="flex items-start gap-2 border-b border-slate-100 py-1.5 last:border-0">
                <span className="activity-dot mt-1.5" />
                <span className="min-w-0 flex-1">
                  <strong className="block text-[10.5px] font-medium text-slate-700">
                    {row.user} {row.action.toLowerCase()} {row.record}
                  </strong>
                  <small className="block truncate text-[9.5px] text-slate-400">{row.module} · {formatDateTime(row.date)}</small>
                </span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Alerts and reminders" description="Unread notifications" action={<PanelLink href="/notifications">Centre</PanelLink>}>
          <div className="flex flex-col">
            {unread.slice(0, 5).map((row) => (
              <Link key={row.id} href={row.href} className="flex items-start gap-2 border-b border-slate-100 py-1.5 last:border-0 hover:bg-slate-50/60">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded bg-teal-50 text-teal-700"><ArrowUpRight className="size-3" /></span>
                <span className="min-w-0">
                  <strong className="block text-[10.5px] font-medium text-slate-700">{row.title}</strong>
                  <small className="block text-[9.5px] text-slate-400">{row.category} · {formatDateTime(row.date)}</small>
                </span>
              </Link>
            ))}
            {unread.length === 0 ? <p className="py-4 text-[10.5px] text-slate-400">All notifications reviewed.</p> : null}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "Record attendance", href: "/attendance?new=1", icon: <CalendarCheck2 /> },
          { label: "Generate payroll", href: "/payroll", icon: <WalletCards /> },
          { label: "Create invoice", href: "/invoices?new=1", icon: <Receipt /> },
          { label: "Worker advance", href: "/advances?new=1", icon: <HandCoins /> },
          { label: "Expiry report", href: "/document-expiry-reports", icon: <FileArchive /> },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] font-medium text-slate-600 shadow-sm transition hover:border-teal-200 hover:text-teal-700"
          >
            <span className="grid size-7 place-items-center rounded-md bg-teal-50 text-teal-700 [&_svg]:size-3.5">{action.icon}</span>
            {action.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
