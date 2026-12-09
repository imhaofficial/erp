"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Banknote, CircleAlert, Percent, Receipt, TrendingUp, Truck } from "lucide-react";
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
import { PageHeader } from "@/components/erp/page-header";
import { Panel, PanelLink } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import {
  billBalance,
  expenseMetrics,
  invoiceBalance,
  payableMetrics,
  receivableAgeing,
  revenueMetrics,
  vatSummary,
} from "@/lib/metrics";
import { formatSAR, formatDate, formatMonth } from "@/lib/ksa-data";

const COLORS = ["#0f766e", "#3f8f86", "#7fb3a9", "#c3d9d3", "#c99a3f"];

export function FinancialOverviewView() {
  const store = useErp();
  const [period, setPeriod] = useState("90");
  const invoices = store.items("invoices");
  const receipts = store.items("receipts");
  const expenses = store.items("expenses");
  const vendorBills = store.items("vendorBills");
  const vendorPayments = store.items("vendorPayments");
  const creditNotes = store.items("creditNotes");
  const clients = store.items("clients");

  const rev = revenueMetrics({ ...store.data, invoices, receipts, creditNotes });
  const exp = expenseMetrics({ ...store.data, expenses, vendorBills });
  const payable = payableMetrics({ ...store.data, vendorBills, vendorPayments });
  const vat = vatSummary({ ...store.data, invoices, creditNotes, vendorBills, expenses });
  const ageing = receivableAgeing(invoices);

  const grossProfit = rev.netRevenue - exp.total;
  const netProfit = grossProfit - exp.expensesTotal * 0.12;

  const monthly = useMemo(() => {
    const months = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
    return months.map((month) => {
      const revenue = invoices.filter((r) => r.date.startsWith(month)).reduce((s, r) => s + r.total, 0);
      const cost =
        expenses.filter((r) => r.date.startsWith(month)).reduce((s, r) => s + r.amount, 0) +
        vendorBills.filter((r) => r.billDate.startsWith(month)).reduce((s, r) => s + r.total, 0);
      const collected = receipts.filter((r) => r.date.startsWith(month)).reduce((s, r) => s + r.amount, 0);
      return { month: formatMonth(month).slice(0, 3), revenue, cost, collected, profit: revenue - cost };
    });
  }, [invoices, expenses, vendorBills, receipts]);

  const cashflow = useMemo(
    () =>
      monthly.map((row) => ({
        month: row.month,
        inflow: row.collected,
        outflow: Math.round(row.cost * 0.72),
        net: row.collected - Math.round(row.cost * 0.72),
      })),
    [monthly],
  );

  const topClients = clients
    .map((client) => ({
      client,
      revenue: invoices.filter((row) => row.clientId === client.id).reduce((sum, row) => sum + row.total, 0),
      outstanding: invoices.filter((row) => row.clientId === client.id).reduce((sum, row) => sum + invoiceBalance(row), 0),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  return (
    <div>
      <PageHeader
        title="Financial overview"
        eyebrow="Finance"
        description="Consolidated view of revenue, cost, profit, receivables, payables and VAT for the selected Saudi entity. Every figure is derived from the shared mock ledger."
        breadcrumbs={[{ label: "Finance" }, { label: "Financial overview" }]}
        actions={
          <select aria-label="Reporting period" className="erp-select h-8 text-[11px]" value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="180">Last 6 months</option>
          </select>
        }
      />

      <StatGrid className="mb-4">
        <StatCard label="Revenue (net of credits)" value={formatSAR(rev.netRevenue)} icon={<TrendingUp />} sub={`${rev.invoices.length} invoices issued`} trend={{ value: "+9.8%" }} />
        <StatCard label="Operating cost" value={formatSAR(exp.total)} icon={<Receipt />} tone="amber" sub="Expenses + vendor bills" />
        <StatCard label="Gross profit" value={formatSAR(grossProfit)} icon={<TrendingUp />} tone="green" sub={`${Math.round((grossProfit / (rev.netRevenue || 1)) * 100)}% margin`} />
        <StatCard label="Net profit (est.)" value={formatSAR(netProfit)} icon={<TrendingUp />} tone="teal" sub="After overhead allocation" />
      </StatGrid>

      <StatGrid className="mb-4">
        <StatCard label="Accounts receivable" value={formatSAR(rev.outstanding)} icon={<CircleAlert />} tone="rose" sub={`${formatSAR(rev.overdue)} overdue`} />
        <StatCard label="Accounts payable" value={formatSAR(payable.payable)} icon={<Truck />} tone="amber" sub={`${formatSAR(payable.overdue)} overdue`} />
        <StatCard label="Cash collected" value={formatSAR(rev.collected)} icon={<Banknote />} tone="green" sub={`${Math.round((rev.collected / (rev.netRevenue || 1)) * 100)}% of revenue`} />
        <StatCard label="Net VAT position" value={formatSAR(vat.payable)} icon={<Percent />} tone="violet" sub="Output − input tax" />
      </StatGrid>

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="Revenue vs cost trend" description="Monthly invoiced revenue, operating cost and collections" action={<span className="chart-note">SAR · Jul–Dec 2026</span>}>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#7c898e" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#9aa4a7" }} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
                <Tooltip formatter={(value) => formatSAR(Number(value))} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="revenue" name="Revenue" fill={COLORS[0]} radius={[3, 3, 0, 0]} />
                <Bar dataKey="cost" name="Cost" fill={COLORS[3]} radius={[3, 3, 0, 0]} />
                <Bar dataKey="collected" name="Collected" fill={COLORS[4]} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Receivable ageing" description="Outstanding client balances by overdue bucket" action={<PanelLink href="/outstanding-reports">Report</PanelLink>}>
          <div className="h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={ageing} dataKey="amount" nameKey="label" innerRadius={40} outerRadius={68} paddingAngle={2}>
                  {ageing.map((entry, index) => (
                    <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatSAR(Number(value))} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-1">
            {ageing.map((row, index) => (
              <div key={row.label} className="flex items-center justify-between text-[10px] text-slate-600">
                <span className="flex items-center gap-1.5"><i className="legend-dot" style={{ background: COLORS[index % COLORS.length] }} />{row.label}</span>
                <span className="flex gap-2"><strong className="tabular-nums">{formatSAR(row.amount)}</strong><span className="text-slate-400">{row.count}</span></span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="Cash flow" description="Collections vs disbursements">
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashflow} margin={{ top: 4, right: 6, left: -26, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 9, fill: "#8a959a" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#9aa4a7" }} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
                <Tooltip formatter={(value) => formatSAR(Number(value))} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Area type="monotone" dataKey="inflow" name="Inflow" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.18} />
                <Area type="monotone" dataKey="outflow" name="Outflow" stroke={COLORS[4]} fill={COLORS[4]} fillOpacity={0.14} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="VAT position" description="Indicative 15% VAT summary">
          <div className="flex flex-col gap-1.5 text-[10.5px] text-slate-600">
            <div className="flex justify-between"><span>Output VAT (sales)</span><strong className="tabular-nums">{formatSAR(vat.output)}</strong></div>
            <div className="flex justify-between"><span>Input VAT (bills)</span><strong className="tabular-nums">{formatSAR(vat.input)}</strong></div>
            <div className="flex justify-between border-t border-slate-200 pt-1.5 text-[12px]"><span>Net VAT payable</span><strong className="tabular-nums">{formatSAR(vat.payable)}</strong></div>
            <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400">VAT filing is presented for design purposes only. No FTA submission occurs and no tax advice is implied.</p>
          </div>
        </Panel>
        <Panel title="Payables by vendor" description="Largest outstanding supplier balances">
          <div className="flex flex-col gap-1">
            {store.items("vendors")
              .map((vendor) => ({ vendor, balance: vendorBills.filter((row) => row.vendorId === vendor.id).reduce((sum, row) => sum + billBalance(row), 0) }))
              .sort((a, b) => b.balance - a.balance)
              .slice(0, 5)
              .map((row) => (
                <div key={row.vendor.id} className="flex items-center justify-between text-[10px] text-slate-600">
                  <span className="max-w-[150px] truncate">{row.vendor.name}</span>
                  <strong className="tabular-nums">{formatSAR(row.balance)}</strong>
                </div>
              ))}
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Top clients by revenue" action={<PanelLink href="/client-reports">Client report</PanelLink>}>
          <div className="flex flex-col">
            {topClients.map((row) => (
              <Link key={row.client.id} href={`/clients/${row.client.id}`} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                <span className="max-w-[190px] truncate">{row.client.name}</span>
                <span className="flex items-center gap-3">
                  <span className="tabular-nums text-slate-700">{formatSAR(row.revenue)}</span>
                  <span className="tabular-nums text-[9.5px] text-rose-500">{formatSAR(row.outstanding)}</span>
                </span>
              </Link>
            ))}
          </div>
        </Panel>
        <Panel title="Overdue invoices" action={<PanelLink href="/outstanding-reports">Outstanding</PanelLink>}>
          <div className="flex flex-col">
            {invoices
              .filter((row) => invoiceBalance(row) > 0)
              .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
              .slice(0, 6)
              .map((row) => (
                <Link key={row.id} href={`/invoices/${row.id}`} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-[10.5px] last:border-0">
                  <span><strong className="block text-slate-700">{row.invoiceNo}</strong><small className="text-[9px] text-slate-400">Due {formatDate(row.dueDate)}</small></span>
                  <span className="flex items-center gap-2"><span className="tabular-nums">{formatSAR(invoiceBalance(row))}</span><StatusBadge status={row.status} /></span>
                </Link>
              ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
