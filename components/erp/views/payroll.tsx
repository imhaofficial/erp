"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Banknote, Download, FileText, Play, Printer, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { Panel, DataList } from "@/components/erp/panel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useErp } from "@/lib/store";
import { buildWpsFile, downloadTextFile } from "@/lib/export";
import {
  formatSAR,
  formatDate,
  formatMonth,
  formatNumber,
  getWorkerName,
  type PayrollLine,
} from "@/lib/ksa-data";

export function PayrollView() {
  const store = useErp();
  const payrollAll = store.items("payroll");
  const workers = store.items("workers");
  const [month, setMonth] = useState("2026-11");
  const [payslip, setPayslip] = useState<PayrollLine | null>(null);

  const rows = useMemo(
    () => payrollAll.filter((row) => row.month === month).sort((a, b) => a.workerId.localeCompare(b.workerId)),
    [payrollAll, month],
  );

  const totals = rows.reduce(
    (acc, row) => ({
      gross: acc.gross + row.grossSalary,
      net: acc.net + row.netSalary,
      allowances:
        acc.allowances +
        row.housingAllowance +
        row.transportAllowance +
        row.foodAllowance +
        row.siteAllowance +
        row.otherAllowances,
      overtime: acc.overtime + row.overtimeAmount,
      deductions: acc.deductions + row.totalDeductions,
    }),
    { gross: 0, net: 0, allowances: 0, overtime: 0, deductions: 0 },
  );

  const setStatus = (ids: string[], status: PayrollLine["status"]) => {
    ids.forEach((id) =>
      store.update(
        "payroll",
        id,
        {
          status,
          paidOn: status === "Paid" ? "2026-12-09" : "",
          wpsStatus: status === "Paid" ? "Confirmed" : status === "Approved" ? "Uploaded" : "Pending",
        },
        { silent: true },
      ),
    );
    store.logActivity("Payroll", status, `${ids.length} payroll lines`, `${ids.length} payroll lines set to ${status} for ${formatMonth(month)}`);
    store.notify(`${ids.length} payroll lines marked ${status.toLowerCase()}.`);
  };

  const columns: Column<PayrollLine>[] = [
    {
      key: "worker",
      header: "Worker",
      sortValue: (row) => getWorkerName(workers.find((w) => w.id === row.workerId)),
      render: (row) => {
        const worker = workers.find((w) => w.id === row.workerId);
        return (
          <Link href={`/workers/${row.workerId}?tab=payroll`} className="block">
            <strong className="block text-[11px] font-medium text-slate-700">{getWorkerName(worker)}</strong>
            <small className="text-[9.5px] text-slate-400">{worker?.code} · {worker?.bankName}</small>
          </Link>
        );
      },
    },
    { key: "basic", header: "Basic", align: "right", sortValue: (row) => row.basicSalary, render: (row) => <span className="tabular-nums">{formatNumber(row.basicSalary)}</span> },
    { key: "allow", header: "Allowances", align: "right", sortValue: (row) => row.housingAllowance + row.transportAllowance + row.foodAllowance + row.siteAllowance, render: (row) => <span className="tabular-nums">{formatNumber(row.housingAllowance + row.transportAllowance + row.foodAllowance + row.siteAllowance)}</span> },
    { key: "ot", header: "Overtime", align: "right", sortValue: (row) => row.overtimeAmount, render: (row) => <span className="tabular-nums">{formatNumber(row.overtimeAmount)}</span> },
    { key: "ded", header: "Deductions", align: "right", sortValue: (row) => row.totalDeductions, render: (row) => <span className="tabular-nums text-rose-600">{formatNumber(row.totalDeductions)}</span> },
    { key: "net", header: "Net pay", align: "right", sortValue: (row) => row.netSalary, render: (row) => <span className="font-semibold tabular-nums text-slate-800">{formatNumber(row.netSalary)}</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    { key: "wps", header: "WPS", render: (row) => <StatusBadge status={row.wpsStatus} /> },
  ];

  const worker = payslip ? workers.find((row) => row.id === payslip.workerId) : null;

  return (
    <div>
      <PageHeader
        title="Payroll"
        eyebrow="Workforce"
        description="Monthly payroll prepared from timesheets, worker compensation, payroll components and advance recovery. WPS export produces a mock salary information file only — no bank transmission occurs."
        breadcrumbs={[{ label: "Workforce" }, { label: "Payroll" }]}
        exportRows={rows.map((row) => ({ Worker: getWorkerName(workers.find((w) => w.id === row.workerId)), Basic: row.basicSalary, Gross: row.grossSalary, Deductions: row.totalDeductions, Net: row.netSalary, Status: row.status }))}
        exportName={`payroll-${month}`}
        actions={
          <Button
            size="sm"
            onClick={() => {
              const drafts = rows.filter((row) => row.status === "Draft");
              if (!drafts.length) { store.notify("No draft payroll lines in this run.", "error"); return; }
              setStatus(drafts.map((row) => row.id), "Processing");
            }}
          >
            <Play data-icon="inline-start" /> Process draft run
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
        <WalletCards className="size-4 text-teal-700" />
        <label htmlFor="payroll-month" className="text-[10.5px] font-semibold text-slate-600">Pay period</label>
        <select id="payroll-month" className="erp-select h-8 text-[11px]" value={month} onChange={(event) => setMonth(event.target.value)}>
          {["2026-10", "2026-11", "2026-12"].map((value) => (
            <option key={value} value={value}>{formatMonth(value)}</option>
          ))}
        </select>
        <span className="text-[10px] text-slate-400">{rows.length} worker lines · cutoff day 28</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const file = buildWpsFile(
                rows.map((row) => {
                  const w = workers.find((item) => item.id === row.workerId);
                  return { workerCode: w?.code ?? row.workerId, name: getWorkerName(w), iban: w?.iban ?? "", net: row.netSalary, month };
                }),
              );
              downloadTextFile(file, `wps-${month}.csv`, "text/csv");
              rows.forEach((row) => store.update("payroll", row.id, { wpsStatus: "Uploaded" }, { silent: true }));
              store.notify("Mock WPS salary file exported. Nothing was sent to a bank.");
            }}
          >
            <Download data-icon="inline-start" /> Export WPS file
          </Button>
          <Button size="sm" variant="outline" onClick={() => setStatus(rows.filter((row) => row.status !== "Paid").map((row) => row.id), "Approved")}>
            <BadgeCheck data-icon="inline-start" /> Approve all
          </Button>
          <Button size="sm" onClick={() => setStatus(rows.filter((row) => row.status === "Approved").map((row) => row.id), "Paid")}>
            <Banknote data-icon="inline-start" /> Mark approved as paid
          </Button>
        </div>
      </div>

      <StatGrid className="mb-4">
        <StatCard label="Gross payroll" value={formatSAR(totals.gross)} icon={<WalletCards />} sub={`${rows.length} workers`} />
        <StatCard label="Allowances" value={formatSAR(totals.allowances)} icon={<FileText />} tone="blue" sub="Housing, transport, food, site" />
        <StatCard label="Overtime" value={formatSAR(totals.overtime)} icon={<FileText />} tone="amber" sub={`${rows.reduce((sum, row) => sum + row.overtimeHours, 0)} hours`} />
        <StatCard label="Net payable" value={formatSAR(totals.net)} icon={<Banknote />} tone="green" sub={`${formatSAR(totals.deductions)} deductions`} />
      </StatGrid>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="Run summary">
          <DataList
            rows={[
              { label: "Draft", value: rows.filter((row) => row.status === "Draft").length },
              { label: "Processing", value: rows.filter((row) => row.status === "Processing").length },
              { label: "Approved", value: rows.filter((row) => row.status === "Approved").length },
              { label: "Paid", value: rows.filter((row) => row.status === "Paid").length },
              { label: "WPS uploaded", value: rows.filter((row) => row.wpsStatus !== "Pending").length },
              { label: "Advance recovery", value: formatSAR(rows.reduce((sum, row) => sum + row.advanceDeduction, 0)) },
            ]}
          />
        </Panel>
        <Panel title="Cost by department" description="Gross pay grouped by worker department">
          <div className="flex flex-col gap-1.5">
            {Object.entries(
              rows.reduce<Record<string, number>>((acc, row) => {
                const dept = workers.find((w) => w.id === row.workerId)?.department ?? "Other";
                acc[dept] = (acc[dept] ?? 0) + row.grossSalary;
                return acc;
              }, {}),
            )
              .sort((a, b) => b[1] - a[1])
              .map(([dept, value]) => (
                <div key={dept} className="flex items-center justify-between text-[10.5px] text-slate-600">
                  <span className="truncate">{dept}</span>
                  <strong className="tabular-nums">{formatSAR(value)}</strong>
                </div>
              ))}
          </div>
        </Panel>
        <Panel title="WPS readiness" description="Salary information file status for the selected period">
          <div className="flex flex-col gap-2">
            <div className="rounded-md border border-amber-100 bg-amber-50/60 p-2 text-[10px] text-amber-800">
              This is a presentation of a WPS-style workflow. No bank, exchange house or HRSD integration exists in this prototype.
            </div>
            <div className="flex items-center justify-between text-[10.5px]"><span className="text-slate-500">Lines with IBAN</span><strong>{rows.filter((row) => workers.find((w) => w.id === row.workerId)?.iban).length} / {rows.length}</strong></div>
            <div className="flex items-center justify-between text-[10.5px]"><span className="text-slate-500">Provider</span><strong className="text-[10px]">{store.settings.wpsProvider}</strong></div>
            <div className="flex items-center justify-between text-[10.5px]"><span className="text-slate-500">Last payment date</span><strong>{formatDate(rows.find((row) => row.paidOn)?.paidOn ?? "")}</strong></div>
          </div>
        </Panel>
      </div>

      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search worker or bank…"
        searchFields={(row) => `${getWorkerName(workers.find((w) => w.id === row.workerId))} ${workers.find((w) => w.id === row.workerId)?.bankName}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Processing", "Approved", "Paid"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "wps", label: "WPS status", options: ["Pending", "Uploaded", "Confirmed"].map((value) => ({ value, label: value })), match: (row, value) => row.wpsStatus === value },
          { key: "dept", label: "All departments", options: [...new Set(workers.map((w) => w.department))].map((value) => ({ value, label: value })), match: (row, value) => workers.find((w) => w.id === row.workerId)?.department === value },
        ]}
        selectable
        bulkActions={(ids, clear) => (
          <>
            <Button size="xs" variant="outline" onClick={() => { setStatus(ids, "Approved"); clear(); }}>Approve</Button>
            <Button size="xs" variant="outline" onClick={() => { setStatus(ids, "Paid"); clear(); }}>Mark paid</Button>
            <Button size="xs" variant="outline" onClick={() => { store.notify(`${ids.length} payslips queued for print.`); clear(); }}>Print payslips</Button>
          </>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View payslip", onSelect: () => setPayslip(row) },
              { label: "Approve line", onSelect: () => setStatus([row.id], "Approved") },
              { label: "Mark paid", onSelect: () => setStatus([row.id], "Paid") },
              { label: "Recalculate overtime", onSelect: () => { const amount = Math.round(row.overtimeHours * (workers.find((w) => w.id === row.workerId)?.hourlyRate ?? 20) * 1.25 * 100) / 100; store.update("payroll", row.id, { overtimeAmount: amount, netSalary: Math.round((row.grossSalary - row.overtimeAmount + amount - row.totalDeductions) * 100) / 100, grossSalary: Math.round((row.grossSalary - row.overtimeAmount + amount) * 100) / 100 }); store.notify("Overtime recalculated at 1.25×."); } },
            ]}
          />
        )}
      />

      <Dialog open={Boolean(payslip)} onOpenChange={(value) => !value && setPayslip(null)}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>Payslip preview</DialogTitle>
            <DialogDescription>{formatMonth(month)} · {store.company.tradeName} · Confidential</DialogDescription>
          </DialogHeader>
          {payslip && worker ? (
            <div className="rounded-lg border border-slate-200 p-4 text-[11px]">
              <div className="flex items-start justify-between border-b border-slate-200 pb-2">
                <div>
                  <strong className="block text-[12px] text-slate-800">{store.company.legalName}</strong>
                  <span className="text-[9.5px] text-slate-500">TRN {store.company.trn} · {store.company.address}</span>
                </div>
                <span className="rounded bg-teal-50 px-2 py-0.5 text-[9px] font-semibold text-teal-700">PAYSLIP</span>
              </div>
              <div className="grid grid-cols-2 gap-2 py-2">
                <div><span className="block text-[9px] uppercase text-slate-400">Employee</span><strong>{getWorkerName(worker)}</strong></div>
                <div><span className="block text-[9px] uppercase text-slate-400">Code</span><strong>{worker.code}</strong></div>
                <div><span className="block text-[9px] uppercase text-slate-400">Designation</span><strong>{worker.department}</strong></div>
                <div><span className="block text-[9px] uppercase text-slate-400">Bank / IBAN</span><strong className="text-[9.5px]">{worker.bankName} · {worker.iban}</strong></div>
                <div><span className="block text-[9px] uppercase text-slate-400">Days worked</span><strong>{payslip.daysWorked}</strong></div>
                <div><span className="block text-[9px] uppercase text-slate-400">Payment status</span><StatusBadge status={payslip.status} /></div>
              </div>
              <table className="w-full border-t border-slate-200">
                <tbody>
                  {[
                    ["Basic salary", payslip.basicSalary],
                    ["Housing allowance", payslip.housingAllowance],
                    ["Transport allowance", payslip.transportAllowance],
                    ["Food allowance", payslip.foodAllowance],
                    ["Site allowance", payslip.siteAllowance],
                    [`Overtime (${payslip.overtimeHours} hrs)`, payslip.overtimeAmount],
                  ].map(([label, value]) => (
                    <tr key={String(label)} className="border-b border-slate-100">
                      <td className="py-1 text-slate-600">{label}</td>
                      <td className="py-1 text-right tabular-nums text-slate-700">{formatNumber(Number(value))}</td>
                    </tr>
                  ))}
                  {[
                    ["Absence deduction", payslip.absenceDeduction],
                    ["Advance recovery", payslip.advanceDeduction],
                    ["Other deductions", payslip.otherDeductions],
                  ].map(([label, value]) => (
                    <tr key={String(label)} className="border-b border-slate-100">
                      <td className="py-1 text-slate-600">{label}</td>
                      <td className="py-1 text-right tabular-nums text-rose-600">({formatNumber(Number(value))})</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="pt-2 text-[12px] font-semibold text-slate-800">Net salary payable</td>
                    <td className="pt-2 text-right text-[12px] font-semibold tabular-nums text-slate-900">SAR {formatNumber(payslip.netSalary)}</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-2 text-[8.5px] leading-relaxed text-slate-400">
                Prototype payslip. WPS transfer and GOSI contributions are simulated — no funds move. Salary is paid in SAR through the employer's WPS provider.
              </p>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayslip(null)}>Close</Button>
            <Button onClick={() => window.print()}><Printer data-icon="inline-start" /> Print payslip</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
