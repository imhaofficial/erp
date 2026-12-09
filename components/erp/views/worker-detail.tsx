"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Banknote, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DetailLayout, RelatedLinks } from "@/components/erp/detail-layout";
import { Panel, DataList } from "@/components/erp/panel";
import { StatusBadge } from "@/components/erp/status-badge";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { useErp } from "@/lib/store";
import { useQueryParam } from "@/components/erp/use-query-param";
import {
  documentBucket,
  attendanceRate,
  invoiceBalance,
} from "@/lib/metrics";
import { formatAED, formatDate, formatDateTime, formatMonth, formatNumber, getWorkerName } from "@/lib/uae-data";

export function WorkerDetailView() {
  const params = useParams<{ id: string }>();
  const store = useErp();
  const [tabParam, setTabParam] = useQueryParam("tab");
  const tab = tabParam ?? "overview";
  const [uploadName, setUploadName] = useState("");

  const worker = store.find("workers", params?.id ?? "");
  const designations = store.items("designations");
  const projects = store.items("projects");
  const sites = store.items("sites");
  const clients = store.items("clients");

  const documents = useMemo(
    () => store.items("workerDocuments").filter((row) => row.workerId === worker?.id),
    [store, worker?.id],
  );
  const attendance = useMemo(
    () => store.items("attendance").filter((row) => row.workerId === worker?.id).sort((a, b) => b.date.localeCompare(a.date)),
    [store, worker?.id],
  );
  const timesheets = useMemo(
    () => store.items("timesheets").filter((row) => row.workerId === worker?.id).sort((a, b) => b.month.localeCompare(a.month)),
    [store, worker?.id],
  );
  const payroll = useMemo(
    () => store.items("payroll").filter((row) => row.workerId === worker?.id).sort((a, b) => b.month.localeCompare(a.month)),
    [store, worker?.id],
  );
  const assignments = useMemo(
    () => store.items("assignments").filter((row) => row.workerId === worker?.id),
    [store, worker?.id],
  );
  const advances = useMemo(
    () => store.items("advances").filter((row) => row.workerId === worker?.id),
    [store, worker?.id],
  );
  const activity = useMemo(
    () => store.items("auditLogs").filter((row) => row.record === worker?.code || row.details.includes(worker?.code ?? "—")).slice(0, 12),
    [store, worker?.code],
  );

  if (!worker) {
    return (
      <Panel title="Worker not found" description="The requested worker record does not exist in this workspace.">
        <Link href="/workers" className="panel-link">Back to workers</Link>
      </Panel>
    );
  }

  const designation = designations.find((row) => row.id === worker.designationId);
  const project = projects.find((row) => row.id === worker.projectId);
  const site = sites.find((row) => row.id === worker.siteId);
  const client = clients.find((row) => row.id === worker.clientId);
  const expiring = documents.filter((doc) => ["Expired", "7 days", "30 days"].includes(documentBucket(doc)));
  const currentPayroll = payroll[0];
  const currentTimesheet = timesheets[0];
  const gross = worker.basicSalary + worker.housingAllowance + worker.transportAllowance + worker.foodAllowance + worker.siteAllowance;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "employment", label: "Employment" },
    { id: "documents", label: "Documents", count: documents.length },
    { id: "attendance", label: "Attendance", count: attendance.length },
    { id: "timesheets", label: "Timesheets", count: timesheets.length },
    { id: "payroll", label: "Payroll", count: payroll.length },
    { id: "activity", label: "Activity" },
  ];

  return (
    <DetailLayout
      title={getWorkerName(worker)}
      subtitle={`${designation?.title ?? "Worker"} · ${worker.department} · ${worker.nationality}`}
      backHref="/workers"
      backLabel="Workers"
      badges={
        <>
          <StatusBadge status={worker.status} />
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-600">{worker.code}</span>
          {expiring.length ? <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[9.5px] font-medium text-rose-600">{expiring.length} document alerts</span> : null}
        </>
      }
      meta={[
        { label: "Designation", value: designation?.title ?? "—" },
        { label: "Project", value: project ? <Link href={`/projects/${project.id}`} className="hover:text-teal-700">{project.name}</Link> : "Unallocated" },
        { label: "Site", value: site?.name ?? "—" },
        { label: "Joining date", value: formatDate(worker.joiningDate) },
        { label: "Mobile", value: worker.mobile },
      ]}
      actions={
        <>
          <Button size="sm" variant="outline" render={<Link href={`/payroll?worker=${worker.id}`} />}>Payroll</Button>
          <Button size="sm" variant="outline" onClick={() => { setTabParam("documents"); }}>
            <Upload data-icon="inline-start" /> Document
          </Button>
        </>
      }
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTabParam}
      sidebar={
        <>
          <Panel title="Quick facts">
            <DataList
              rows={[
                { label: "Nationality", value: worker.nationality },
                { label: "Date of birth", value: formatDate(worker.dateOfBirth) },
                { label: "Emirates ID", value: worker.emiratesId },
                { label: "Passport", value: worker.passportNumber },
                { label: "Visa expiry", value: formatDate(worker.visaExpiry) },
                { label: "Accommodation", value: worker.accommodationStatus },
                { label: "Bank", value: worker.bankName },
                { label: "IBAN", value: <span className="break-all text-[10px]">{worker.iban}</span> },
              ]}
            />
          </Panel>
          <Panel title="Related records">
            <RelatedLinks
              title="Linked"
              links={[
                ...(project ? [{ label: project.name, href: `/projects/${project.id}`, meta: "Project" }] : []),
                ...(client ? [{ label: client.name, href: `/clients/${client.id}`, meta: "Client" }] : []),
                ...(site ? [{ label: site.name, href: `/sites/${site.id}`, meta: "Site" }] : []),
                { label: "Attendance register", href: `/attendance?worker=${worker.id}`, meta: `${attendance.length}` },
                { label: "Timesheets", href: `/timesheets?worker=${worker.id}`, meta: `${timesheets.length}` },
              ]}
            />
          </Panel>
        </>
      }
    >
      {tab === "overview" ? (
        <>
          <StatGrid className="lg:grid-cols-4">
            <StatCard label="Gross monthly package" value={formatAED(gross)} sub="Basic + allowances" icon={<Banknote />} />
            <StatCard label="Attendance (Dec)" value={`${attendanceRate(attendance.filter((a) => a.date.startsWith("2026-12")))}%`} sub={`${attendance.filter((a) => a.date.startsWith("2026-12") && a.status === "Present").length} present days`} tone="blue" />
            <StatCard label="Net pay last month" value={formatAED(currentPayroll?.netSalary ?? 0)} sub={currentPayroll ? formatMonth(currentPayroll.month) : "No payroll"} tone="green" />
            <StatCard label="Advance balance" value={formatAED(advances.reduce((sum, row) => sum + row.remainingBalance, 0))} sub={`${advances.length} advances recorded`} tone="amber" />
          </StatGrid>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title="Employment summary">
              <DataList
                rows={[
                  { label: "Employment type", value: worker.employmentType },
                  { label: "Worker type", value: worker.workerType },
                  { label: "Department", value: worker.department },
                  { label: "Joining date", value: formatDate(worker.joiningDate) },
                  { label: "Standard hours", value: `${worker.standardHours} hrs / day` },
                  { label: "Weekly days", value: `${worker.weeklyDays} days` },
                  { label: "Overtime policy", value: worker.overtimePolicy },
                  { label: "Shift", value: assignments.find((a) => a.status === "Active")?.shift ?? "Day" },
                ]}
              />
            </Panel>
            <Panel title="Contact & emergency">
              <DataList
                rows={[
                  { label: "Mobile", value: worker.mobile },
                  { label: "Email", value: worker.email },
                  { label: "Address", value: worker.address },
                  { label: "Accommodation", value: worker.accommodation },
                  { label: "Emergency contact", value: worker.emergencyName },
                  { label: "Relationship", value: worker.emergencyRelation },
                  { label: "Emergency phone", value: worker.emergencyPhone },
                  { label: "Nationality", value: worker.nationality },
                ]}
              />
            </Panel>
          </div>
          <Panel title="Document status">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {documents.map((doc) => (
                <div key={doc.id} className="rounded-md border border-slate-200 px-2 py-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[10px] font-medium text-slate-700">{doc.type}</span>
                    <StatusBadge status={documentBucket(doc)} />
                  </div>
                  <p className="mt-0.5 text-[9.5px] text-slate-400">Expires {formatDate(doc.expiryDate)}</p>
                </div>
              ))}
            </div>
          </Panel>
        </>
      ) : null}

      {tab === "employment" ? (
        <div className="grid grid-cols-1 gap-4">
          <Panel title="Assignment history" description="Project deployment records for this worker">
            <div className="flex flex-col">
              {assignments.map((row) => (
                <div key={row.id} className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 last:border-0">
                  <span className="min-w-0">
                    <strong className="block truncate text-[11px] font-medium text-slate-700">{projects.find((p) => p.id === row.projectId)?.name ?? "Project"}</strong>
                    <small className="text-[9.5px] text-slate-400">{row.role} · {row.shift} shift · {row.supervisor}</small>
                  </span>
                  <span className="text-right text-[10px] text-slate-500">
                    {formatDate(row.startDate)} → {formatDate(row.endDate)}
                    <StatusBadge status={row.status} className="mt-0.5" />
                  </span>
                </div>
              ))}
              {assignments.length === 0 ? <p className="py-3 text-[10.5px] text-slate-400">No assignments recorded.</p> : null}
            </div>
          </Panel>
          <Panel title="Salary and bank details">
            <DataList
              rows={[
                { label: "Basic salary", value: formatAED(worker.basicSalary) },
                { label: "Housing allowance", value: formatAED(worker.housingAllowance) },
                { label: "Transport allowance", value: formatAED(worker.transportAllowance) },
                { label: "Food allowance", value: formatAED(worker.foodAllowance) },
                { label: "Site allowance", value: formatAED(worker.siteAllowance) },
                { label: "Hourly rate", value: `AED ${worker.hourlyRate}` },
                { label: "Bank", value: worker.bankName },
                { label: "Account name", value: worker.bankAccountName },
                { label: "IBAN", value: <span className="break-all">{worker.iban}</span> },
                { label: "Salary type", value: worker.salaryType },
              ]}
            />
          </Panel>
        </div>
      ) : null}

      {tab === "documents" ? (
        <Panel
          title="Worker documents"
          description="Emirates ID, passport, visa, labour card, medical and insurance records"
          action={
            <div className="flex items-center gap-2">
              <input
                id="worker-doc-upload"
                type="file"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  setUploadName(file.name);
                  store.notify(`${file.name} added to the upload queue (prototype only).`);
                }}
              />
              <Button size="sm" variant="outline" onClick={() => document.getElementById("worker-doc-upload")?.click()}>
                <Upload data-icon="inline-start" /> Upload
              </Button>
            </div>
          }
        >
          {uploadName ? <p className="mb-2 rounded border border-teal-100 bg-teal-50 px-2 py-1 text-[10px] text-teal-700">Queued: {uploadName}. Prototype files are not transmitted anywhere.</p> : null}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-[11px]">
              <thead className="border-b border-slate-200 text-left text-[9px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-1.5">Type</th>
                  <th className="py-1.5">Number</th>
                  <th className="py-1.5">Expiry</th>
                  <th className="py-1.5">Status</th>
                  <th className="py-1.5">File</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className="border-b border-slate-100">
                    <td className="py-1.5 text-slate-700">{doc.type}</td>
                    <td className="py-1.5 text-[10px] text-slate-500">{doc.number}</td>
                    <td className="py-1.5 tabular-nums text-slate-600">{formatDate(doc.expiryDate)}</td>
                    <td className="py-1.5"><StatusBadge status={documentBucket(doc)} /></td>
                    <td className="py-1.5">
                      <button
                        type="button"
                        className="text-[10px] text-teal-700 hover:underline"
                        onClick={() => store.notify(`${doc.fileName} opened in the prototype viewer.`)}
                      >
                        {doc.fileName}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : null}

      {tab === "attendance" ? (
        <Panel title="Attendance history" description="Most recent 40 records">
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full min-w-[520px] text-[11px]">
              <thead className="sticky top-0 bg-slate-50 text-left text-[9px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-2 py-1.5">Date</th>
                  <th className="px-2 py-1.5">Status</th>
                  <th className="px-2 py-1.5">Clock in / out</th>
                  <th className="px-2 py-1.5 text-right">Regular</th>
                  <th className="px-2 py-1.5 text-right">Overtime</th>
                  <th className="px-2 py-1.5">Shift</th>
                </tr>
              </thead>
              <tbody>
                {attendance.slice(0, 40).map((row) => (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="px-2 py-1.5 tabular-nums text-slate-600">{formatDate(row.date)}</td>
                    <td className="px-2 py-1.5"><StatusBadge status={row.status} /></td>
                    <td className="px-2 py-1.5 text-slate-500">{row.clockIn || "—"} / {row.clockOut || "—"}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{row.regularHours}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{row.overtimeHours}</td>
                    <td className="px-2 py-1.5 text-slate-500">{row.shift}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : null}

      {tab === "timesheets" ? (
        <Panel title="Timesheets">
          <div className="flex flex-col">
            {timesheets.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 last:border-0">
                <span>
                  <strong className="block text-[11px] text-slate-700">{formatMonth(row.month)}</strong>
                  <small className="text-[9.5px] text-slate-400">{row.regularHours} regular + {row.overtimeHours} OT hours · {row.presentDays} present</small>
                </span>
                <StatusBadge status={row.status} />
              </div>
            ))}
            {timesheets.length === 0 ? <p className="py-3 text-[10.5px] text-slate-400">No timesheets recorded.</p> : null}
          </div>
        </Panel>
      ) : null}

      {tab === "payroll" ? (
        <>
          <StatGrid className="lg:grid-cols-3">
            <StatCard label="Last net pay" value={formatAED(currentPayroll?.netSalary ?? 0)} sub={currentPayroll ? formatMonth(currentPayroll.month) : "—"} />
            <StatCard label="Total paid (3 months)" value={formatAED(payroll.filter((p) => p.status === "Paid").reduce((sum, p) => sum + p.netSalary, 0))} tone="green" />
            <StatCard label="Outstanding advance" value={formatAED(advances.reduce((sum, row) => sum + row.remainingBalance, 0))} tone="amber" />
          </StatGrid>
          <Panel title="Payslip history">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-[11px]">
                <thead className="border-b border-slate-200 text-left text-[9px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-1.5">Month</th>
                    <th className="py-1.5 text-right">Basic</th>
                    <th className="py-1.5 text-right">Allowances</th>
                    <th className="py-1.5 text-right">Overtime</th>
                    <th className="py-1.5 text-right">Deductions</th>
                    <th className="py-1.5 text-right">Net</th>
                    <th className="py-1.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payroll.map((row) => (
                    <tr key={row.id} className="border-b border-slate-100">
                      <td className="py-1.5 text-slate-700">{formatMonth(row.month)}</td>
                      <td className="py-1.5 text-right tabular-nums">{formatNumber(row.basicSalary)}</td>
                      <td className="py-1.5 text-right tabular-nums">{formatNumber(row.housingAllowance + row.transportAllowance + row.foodAllowance + row.siteAllowance)}</td>
                      <td className="py-1.5 text-right tabular-nums">{formatNumber(row.overtimeAmount)}</td>
                      <td className="py-1.5 text-right tabular-nums text-rose-600">{formatNumber(row.totalDeductions)}</td>
                      <td className="py-1.5 text-right font-semibold tabular-nums text-slate-800">{formatNumber(row.netSalary)}</td>
                      <td className="py-1.5"><StatusBadge status={row.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      ) : null}

      {tab === "activity" ? (
        <Panel title="Activity history" description="Audit entries referencing this worker">
          <div className="flex flex-col">
            {activity.map((row) => (
              <div key={row.id} className="flex items-start gap-2 border-b border-slate-100 py-2 last:border-0">
                <span className="activity-dot mt-1.5" />
                <span className="min-w-0 flex-1">
                  <strong className="block text-[11px] font-medium text-slate-700">{row.action} · {row.module}</strong>
                  <small className="block text-[9.5px] text-slate-400">{row.details} · {row.user} · {formatDateTime(row.date)}</small>
                </span>
              </div>
            ))}
            {activity.length === 0 ? <p className="py-3 text-[10.5px] text-slate-400">No audit entries reference this worker yet. Changes made from the prototype will appear here.</p> : null}
          </div>
        </Panel>
      ) : null}

      {currentTimesheet ? (
        <p className="mt-3 text-[9.5px] text-slate-400">
          Latest timesheet: {formatMonth(currentTimesheet.month)} · {currentTimesheet.totalHours} hours · approved by {currentTimesheet.reviewedBy || "pending"}.
        </p>
      ) : null}
      {currentPayroll ? (
        <p className="text-[9.5px] text-slate-400">
          Invoice exposure linked to this worker&apos;s project: {formatAED(store.items("invoices").filter((row) => row.projectId === worker.projectId).reduce((sum, row) => sum + invoiceBalance(row), 0))}.
        </p>
      ) : null}
    </DetailLayout>
  );
}
