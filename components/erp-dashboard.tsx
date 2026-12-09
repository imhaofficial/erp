"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  CircleAlert,
  Clock3,
  Download,
  FileCheck2,
  FileText,
  HardHat,
  HandCoins,
  ReceiptText,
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
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatDate,
  formatSAR,
  getDesignationName,
  getWorkerName,
  type DemoData,
} from "@/lib/erp-data";

type DashboardProps = {
  data: DemoData;
  companyId: string;
  onNavigate: (section: string) => void;
};
const CHART_COLORS = ["#0f766e", "#4f7f7b", "#a8c6bd", "#d8e6df", "#718096"];

function KpiCard({
  title,
  value,
  sub,
  icon: Icon,
  trend,
  tone = "teal",
  onClick,
}: {
  title: string;
  value: string;
  sub: string;
  icon: typeof UsersRound;
  trend?: string;
  tone?: string;
  onClick?: () => void;
}) {
  return (
    <button className="kpi-card text-left" onClick={onClick} type="button">
      <div className="flex items-start justify-between gap-3">
        <span className="kpi-icon" data-tone={tone}>
          <Icon aria-hidden="true" />
        </span>
        {trend && (
          <span className="kpi-trend">
            <ArrowUpRight aria-hidden="true" />
            {trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        <div className="kpi-value">{value}</div>
        <div className="kpi-label">{title}</div>
        <div className="kpi-sub">{sub}</div>
      </div>
    </button>
  );
}

function Panel({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={`erp-panel ${className}`}>
      <CardHeader className="flex-row items-center justify-between border-b border-slate-100 px-5 py-4">
        <CardTitle className="text-[14px] font-semibold text-slate-800">
          {title}
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent className="px-5 py-4">{children}</CardContent>
    </Card>
  );
}

function downloadCsv(
  rows: Record<string, string | number>[],
  filename: string,
) {
  const headers = Object.keys(rows[0] ?? {});
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((key) => `"${String(row[key] ?? "").replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ErpDashboard({ data, companyId, onNavigate }: DashboardProps) {
  const [period, setPeriod] = useState("90");
  const activeWorkers = data.workers.filter((x) => x.companyId === companyId);
  const workers = activeWorkers.filter((x) => x.status === "Active");
  const assignments = data.assignments.filter(
    (x) => x.companyId === companyId && x.status === "Active",
  );
  const clients = data.clients.filter(
    (x) => x.companyId === companyId && x.status === "Active",
  );
  const invoices = data.invoices.filter((x) => x.companyId === companyId);
  const payroll = data.payroll.filter((x) => x.companyId === companyId);
  const expenses = data.expenses.filter((x) => x.companyId === companyId);
  const windowStart =
    period === "30"
      ? "2026-10-26"
      : period === "90"
        ? "2026-08-27"
        : "2026-01-01";
  const periodRevenue = invoices
    .filter((x) => x.date >= windowStart)
    .reduce((sum, x) => sum + x.total - (x.credited ?? 0), 0);
  const periodExpenses = expenses
    .filter((x) => x.date >= windowStart)
    .reduce((sum, x) => sum + x.amount + x.tax, 0);
  const novemberPayroll = payroll
    .filter((x) => x.month === "2026-11")
    .reduce((sum, x) => sum + x.netSalary, 0);
  const outstanding = invoices.reduce(
    (sum, x) => sum + Math.max(0, x.total - x.paid - (x.credited ?? 0)),
    0,
  );
  const iqamaAlerts = [...workers]
    .filter((x) => x.iqamaExpiry <= "2027-01-31")
    .sort((a, b) => a.iqamaExpiry.localeCompare(b.iqamaExpiry))
    .slice(0, 5);
  const pendingTimesheets = data.timesheets.filter(
    (x) => x.companyId === companyId && x.status === "Pending approval",
  );
  const dueInvoices = invoices
    .filter(
      (x) =>
        x.total > x.paid + (x.credited ?? 0) &&
        (x.status === "Overdue" || x.dueDate <= "2026-11-25"),
    )
    .slice(0, 4);
  const recentPayments = data.receipts
    .filter((x) => x.companyId === companyId)
    .slice(0, 4);
  const expiringContracts = data.contracts
    .filter((x) => x.companyId === companyId && x.status === "Expiring soon")
    .slice(0, 4);
  const recentActivity = data.auditLogs
    .filter((x) => x.companyId === companyId)
    .slice(0, 5);

  const revenueTrend = useMemo(
    () =>
      (period === "30"
        ? [11]
        : period === "90"
          ? [9, 10, 11]
          : [7, 8, 9, 10, 11]
      ).map((month) => {
        const key = `2026-${String(month).padStart(2, "0")}`;
        const monthInvoices = invoices.filter((x) => x.date.startsWith(key));
        const monthExpenses = expenses.filter((x) => x.date.startsWith(key));
        return {
          month: new Intl.DateTimeFormat("en", { month: "short" }).format(
            new Date(2026, month - 1, 1),
          ),
          revenue: Math.round(
            monthInvoices.reduce(
              (sum, x) => sum + x.total - (x.credited ?? 0),
              0,
            ) / 1000,
          ),
          expenses: Math.round(
            monthExpenses.reduce((sum, x) => sum + x.amount + x.tax, 0) / 1000,
          ),
        };
      }),
    [invoices, expenses, period],
  );
  const designationData = useMemo(
    () =>
      data.designations
        .map((designation) => ({
          name: designation.name,
          value: workers.filter((x) => x.designationId === designation.id)
            .length,
        }))
        .filter((x) => x.value > 0)
        .sort((a, b) => b.value - a.value)
        .slice(0, 5),
    [data.designations, workers],
  );
  const allocationData = useMemo(
    () =>
      clients
        .map((client) => ({
          name: client.name.replace(" Construction", ""),
          workers: assignments.filter((x) => x.clientId === client.id).length,
        }))
        .filter((x) => x.workers > 0)
        .sort((a, b) => b.workers - a.workers)
        .slice(0, 6),
    [clients, assignments],
  );
  const attendanceData = useMemo(
    () =>
      (period === "30" ? [11] : [9, 10, 11]).map((month) => {
        const key = `2026-${String(month).padStart(2, "0")}`;
        const rows = data.attendance.filter(
          (x) => x.companyId === companyId && x.date.startsWith(key),
        );
        return {
          month: new Intl.DateTimeFormat("en", { month: "short" }).format(
            new Date(2026, month - 1, 1),
          ),
          present: rows.filter((x) => x.status === "Present").length,
          absent: rows.filter((x) => x.status === "Absent").length,
          leave: rows.filter((x) => x.status === "Leave").length,
        };
      }),
    [data.attendance, companyId, period],
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow">OVERVIEW / EXECUTIVE DASHBOARD</div>
          <h1 className="page-title mt-1">Good morning, Nadia</h1>
          <p className="page-description">
            Here&apos;s your workforce and operations summary for today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="dashboard-period">
            Reporting period
          </label>
          <select
            id="dashboard-period"
            className="erp-select min-w-36"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Year to date</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv(
                revenueTrend.map((row) => ({
                  Month: row.month,
                  RevenueSAR: row.revenue * 1000,
                  ExpensesSAR: row.expenses * 1000,
                })),
                "nizam-executive-summary.csv",
              )
            }
          >
            <Download data-icon="inline-start" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          title="Total workers"
          value={String(activeWorkers.length)}
          sub="Across all active projects"
          icon={UsersRound}
          trend="6.8%"
          onClick={() => onNavigate("workers")}
        />
        <KpiCard
          title="Active workers"
          value={String(workers.length)}
          sub={`${Math.round((workers.length / Math.max(activeWorkers.length, 1)) * 100)}% of the workforce`}
          icon={HardHat}
          tone="blue"
          onClick={() => onNavigate("workers")}
        />
        <KpiCard
          title="Rental workers"
          value={String(
            workers.filter((x) => x.workerType === "Rental").length,
          )}
          sub="Currently deployed"
          icon={CalendarDays}
          tone="gold"
          onClick={() => onNavigate("assignments")}
        />
        <KpiCard
          title="Active clients"
          value={String(clients.length)}
          sub={`${data.projects.filter((x) => x.companyId === companyId && x.status === "Active").length} projects in progress`}
          icon={FileCheck2}
          tone="violet"
          onClick={() => onNavigate("clients")}
        />
        <KpiCard
          title="Active assignments"
          value={String(assignments.length)}
          sub="Across staffed sites"
          icon={HardHat}
          trend="4.2%"
          tone="blue"
          onClick={() => onNavigate("assignments")}
        />
        <KpiCard
          title="Monthly payroll"
          value={formatSAR(novemberPayroll)}
          sub="November 2026 · net pay"
          icon={WalletCards}
          tone="violet"
          onClick={() => onNavigate("payroll")}
        />
        <KpiCard
          title="Revenue · selected period"
          value={formatSAR(periodRevenue)}
          sub={`${period} day reporting window`}
          icon={ReceiptText}
          trend="8.1%"
          onClick={() => onNavigate("invoices")}
        />
        <KpiCard
          title="Outstanding receivables"
          value={formatSAR(outstanding)}
          sub={`${invoices.filter((x) => x.total > x.paid).length} invoices awaiting payment`}
          icon={HandCoins}
          tone="gold"
          onClick={() => onNavigate("invoices")}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.9fr)]">
        <Panel
          title="Revenue vs. expenses"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("financial-overview")}
            >
              Financial overview <ChevronRight />
            </button>
          }
        >
          <div className="chart-legend">
            <span>
              <i className="legend-dot bg-teal-700" />
              Revenue
            </span>
            <span>
              <i className="legend-dot bg-slate-300" />
              Expenses
            </span>
            <span className="chart-note">Amounts in SAR thousands</span>
          </div>
          <div className="h-[232px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={revenueTrend}
                margin={{ top: 12, right: 8, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f766e" stopOpacity={0.18} />
                    <stop offset="90%" stopColor="#0f766e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#edf1f2" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#86919b", fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#86919b", fontSize: 11 }}
                  tickFormatter={(value) => `${value}k`}
                />
                <Tooltip
                  formatter={(value) => [`SAR ${Number(value) * 1000}`, ""]}
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "#e6e9eb",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0f766e"
                  strokeWidth={2.5}
                  fill="url(#revenueFill)"
                  activeDot={{ r: 4 }}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#a6b0b8"
                  strokeWidth={2}
                  fill="transparent"
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footer">
            <span>
              Selected period spend <strong>{formatSAR(periodExpenses)}</strong>
            </span>
            <span>
              Net operating margin{" "}
              <strong>{formatSAR(periodRevenue - periodExpenses)}</strong>
            </span>
          </div>
        </Panel>
        <Panel
          title="Workforce by designation"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("workforce-reports")}
            >
              View report <ChevronRight />
            </button>
          }
        >
          <div className="flex h-[232px] items-center justify-center gap-2">
            <div className="h-[220px] w-[58%]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={designationData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={84}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {designationData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} workers`, ""]}
                    contentStyle={{
                      borderRadius: 8,
                      borderColor: "#e6e9eb",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex min-w-0 flex-col gap-3">
              {designationData.slice(0, 5).map((item, i) => (
                <div key={item.name} className="flex items-center gap-2.5">
                  <i
                    className="legend-dot shrink-0"
                    style={{
                      backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                    }}
                  />
                  <span className="truncate text-[11px] text-slate-600">
                    {item.name}
                  </span>
                  <span className="ml-auto text-xs font-semibold text-slate-800">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="chart-footer">
            <span>Active headcount</span>
            <strong>{workers.length} workers</strong>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel
          title="Monthly attendance"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("attendance-reports")}
            >
              Attendance report <ChevronRight />
            </button>
          }
        >
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={attendanceData}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid vertical={false} stroke="#edf1f2" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#86919b", fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#86919b", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "#e6e9eb",
                    fontSize: 12,
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={7}
                  wrapperStyle={{ fontSize: 11, color: "#64717c" }}
                />
                <Bar
                  dataKey="present"
                  name="Present"
                  fill="#147d72"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="absent"
                  name="Absent"
                  fill="#d8907d"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="leave"
                  name="Leave"
                  fill="#d8c48b"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel
          title="Worker allocation by client"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("assignments")}
            >
              Assignments <ChevronRight />
            </button>
          }
        >
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={allocationData}
                margin={{ top: 3, right: 15, left: 15, bottom: 3 }}
              >
                <CartesianGrid horizontal={false} stroke="#edf1f2" />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#86919b", fontSize: 10 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={118}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#65717c", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "#e6e9eb",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="workers"
                  name="Active workers"
                  fill="#4d8e82"
                  radius={[0, 4, 4, 0]}
                  barSize={17}
                  onClick={() => onNavigate("assignments")}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel
          title="Document renewals"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("worker-documents")}
            >
              All documents <ChevronRight />
            </button>
          }
        >
          <div className="dashboard-list">
            {iqamaAlerts.map((worker) => (
              <button
                key={worker.id}
                className="list-row"
                onClick={() => onNavigate("worker-documents")}
              >
                <span className="avatar-initials">
                  {worker.firstName[0]}
                  {worker.lastName[0]}
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <strong className="block truncate">
                    {getWorkerName(worker)}
                  </strong>
                  <small>
                    {worker.workerCode} ·{" "}
                    {getDesignationName(
                      worker.designationId,
                      data.designations,
                    )}
                  </small>
                </span>
                <span className="text-right">
                  <strong className="block text-[11px]">
                    {formatDate(worker.iqamaExpiry)}
                  </strong>
                  <small className="text-amber-700">Iqama expiry</small>
                </span>
                <CircleAlert className="ml-2 size-4 shrink-0 text-amber-600" />
              </button>
            ))}
            {iqamaAlerts.length === 0 && (
              <p className="empty-inline">
                No upcoming Iqama renewals in this reporting window.
              </p>
            )}
          </div>
        </Panel>
        <Panel
          title="Pending timesheet approvals"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("timesheets")}
            >
              Approval queue <ChevronRight />
            </button>
          }
        >
          <div className="dashboard-list">
            {pendingTimesheets.slice(0, 5).map((timesheet) => {
              const worker = data.workers.find(
                (x) => x.id === timesheet.workerId,
              );
              return (
                <button
                  key={timesheet.id}
                  className="list-row"
                  onClick={() => onNavigate("timesheets")}
                >
                  <span className="list-icon bg-blue-50 text-blue-700">
                    <Clock3 />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <strong className="block truncate">
                      {worker ? getWorkerName(worker) : timesheet.workerId}
                    </strong>
                    <small>
                      {worker?.workerCode} · {timesheet.month}
                    </small>
                  </span>
                  <span className="text-right">
                    <strong className="block text-[11px]">
                      {timesheet.totalHours} hrs
                    </strong>
                    <small>{timesheet.overtimeHours} OT hrs</small>
                  </span>
                  <Badge
                    variant="outline"
                    className="ml-2 border-amber-200 bg-amber-50 text-[10px] text-amber-800"
                  >
                    Review
                  </Badge>
                </button>
              );
            })}
            {pendingTimesheets.length === 0 && (
              <p className="empty-inline">All timesheets are up to date.</p>
            )}
          </div>
        </Panel>
        <Panel
          title="Outstanding client invoices"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("invoices")}
            >
              View invoices <ChevronRight />
            </button>
          }
        >
          <div className="dashboard-list">
            {dueInvoices.map((invoice) => {
              const client = data.clients.find(
                (x) => x.id === invoice.clientId,
              );
              return (
                <button
                  key={invoice.id}
                  className="list-row"
                  onClick={() => onNavigate("invoices")}
                >
                  <span className="list-icon bg-rose-50 text-rose-700">
                    <FileText />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <strong className="block truncate">
                      {client?.name ?? "Client"}
                    </strong>
                    <small>
                      {invoice.invoiceNo} · Due {formatDate(invoice.dueDate)}
                    </small>
                  </span>
                  <span className="text-right">
                    <strong className="block text-[11px]">
                      {formatSAR(
                        invoice.total - invoice.paid - (invoice.credited ?? 0),
                      )}
                    </strong>
                    <small className="text-rose-700">{invoice.status}</small>
                  </span>
                </button>
              );
            })}
            {dueInvoices.length === 0 && (
              <p className="empty-inline">No overdue invoices.</p>
            )}
          </div>
        </Panel>
        <Panel
          title="Recent receipts"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("receipts")}
            >
              All receipts <ChevronRight />
            </button>
          }
        >
          <div className="dashboard-list">
            {recentPayments.map((receipt) => {
              const client = data.clients.find(
                (x) => x.id === receipt.clientId,
              );
              return (
                <button
                  key={receipt.id}
                  className="list-row"
                  onClick={() => onNavigate("receipts")}
                >
                  <span className="list-icon bg-emerald-50 text-emerald-700">
                    <HandCoins />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <strong className="block truncate">
                      {client?.name ?? "Client"}
                    </strong>
                    <small>
                      {receipt.receiptNo} · {formatDate(receipt.date)}
                    </small>
                  </span>
                  <strong className="text-[11px]">
                    {formatSAR(receipt.amount)}
                  </strong>
                </button>
              );
            })}
            {recentPayments.length === 0 && (
              <p className="empty-inline">No recent receipts.</p>
            )}
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Panel
          title="Recent activity"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("audit-logs")}
            >
              Audit log <ChevronRight />
            </button>
          }
        >
          <div className="dashboard-list">
            {recentActivity.map((item) => (
              <div key={item.id} className="list-row">
                <span className="activity-dot" />
                <span className="min-w-0 flex-1">
                  <strong className="block truncate">
                    {item.user}{" "}
                    <span className="font-normal text-slate-500">
                      {item.action.toLowerCase()}
                    </span>{" "}
                    {item.record}
                  </strong>
                  <small>
                    {item.module} · {item.details}
                  </small>
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">
                  {formatDate(item.date)}
                </span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel
          title="Contract renewals"
          action={
            <button
              className="panel-link"
              onClick={() => onNavigate("contracts")}
            >
              View contracts <ChevronRight />
            </button>
          }
        >
          <div className="dashboard-list">
            {expiringContracts.map((contract) => {
              const client = data.clients.find(
                (x) => x.id === contract.clientId,
              );
              return (
                <button
                  key={contract.id}
                  className="list-row"
                  onClick={() => onNavigate("contracts")}
                >
                  <span className="list-icon bg-amber-50 text-amber-700">
                    <CalendarDays />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <strong className="block truncate">
                      {contract.contractNo}
                    </strong>
                    <small>{client?.name ?? "Client"}</small>
                  </span>
                  <span className="text-right">
                    <strong className="block text-[11px]">
                      {formatDate(contract.endDate)}
                    </strong>
                    <small className="text-amber-700">Renewal due</small>
                  </span>
                </button>
              );
            })}
            {expiringContracts.length === 0 && (
              <p className="empty-inline">No contracts expiring soon.</p>
            )}
          </div>
        </Panel>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 text-[10px] text-slate-400">
        <span>
          Showing operational data for the selected company. Amounts in Saudi
          Riyal (SAR).
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarDays /> Updated 25 Nov 2026, 09:41 AST
        </span>
      </div>
    </div>
  );
}
