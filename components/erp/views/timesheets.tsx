"use client";

import { useMemo, useState } from "react";
import { Check, ClipboardCheck, Clock3, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { Panel } from "@/components/erp/panel";
import { useErp } from "@/lib/store";
import { formatMonth, getWorkerName, type Timesheet } from "@/lib/uae-data";

export function TimesheetsView() {
  const store = useErp();
  const timesheets = store.items("timesheets");
  const workers = store.items("workers");
  const projects = store.items("projects");
  const [month, setMonth] = useState("2026-11");

  const monthRows = useMemo(() => timesheets.filter((row) => row.month === month), [timesheets, month]);
  const pending = monthRows.filter((row) => row.status === "Submitted");

  const setStatus = (ids: string[], status: Timesheet["status"]) => {
    ids.forEach((id) => store.update("timesheets", id, { status, reviewedBy: "Operations Manager" }, { silent: true }));
    store.logActivity("Timesheets", status === "Approved" ? "Approved" : status, `${ids.length} timesheets`, `${ids.length} timesheets marked ${status} for ${formatMonth(month)}`);
    store.notify(`${ids.length} timesheets marked ${status.toLowerCase()}.`);
  };

  const columns: Column<Timesheet>[] = [
    {
      key: "worker",
      header: "Worker",
      sortValue: (row) => getWorkerName(workers.find((w) => w.id === row.workerId)),
      render: (row) => {
        const worker = workers.find((w) => w.id === row.workerId);
        return (
          <span>
            <strong className="block text-[11px] font-medium text-slate-700">{getWorkerName(worker)}</strong>
            <small className="text-[9.5px] text-slate-400">{worker?.code} · {projects.find((p) => p.id === row.projectId)?.name}</small>
          </span>
        );
      },
    },
    { key: "regular", header: "Regular hrs", align: "right", sortValue: (row) => row.regularHours, render: (row) => <span className="tabular-nums">{row.regularHours}</span> },
    { key: "ot", header: "Overtime hrs", align: "right", sortValue: (row) => row.overtimeHours, render: (row) => <span className="tabular-nums">{row.overtimeHours}</span> },
    { key: "break", header: "Break hrs", align: "right", render: (row) => <span className="tabular-nums text-slate-500">{row.breakHours}</span> },
    { key: "total", header: "Total hrs", align: "right", sortValue: (row) => row.totalHours, render: (row) => <span className="font-semibold tabular-nums">{row.totalHours}</span> },
    { key: "days", header: "P / A / L", render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{row.presentDays} / {row.absentDays} / {row.leaveDays}</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    { key: "review", header: "Reviewed by", render: (row) => <span className="text-[10px] text-slate-500">{row.reviewedBy || "—"}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Timesheets"
        eyebrow="Workforce"
        description="Monthly time records generated from attendance. Approval locks the record for payroll preparation."
        breadcrumbs={[{ label: "Workforce" }, { label: "Timesheets" }]}
        exportRows={monthRows.map((row) => ({ Worker: getWorkerName(workers.find((w) => w.id === row.workerId)), Regular: row.regularHours, Overtime: row.overtimeHours, Total: row.totalHours, Status: row.status }))}
        exportName={`timesheets-${month}`}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setStatus(pending.map((row) => row.id), "Approved");
            }}
          >
            <Check data-icon="inline-start" /> Approve submitted ({pending.length})
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
        <ClipboardCheck className="size-4 text-teal-700" />
        <label htmlFor="timesheet-month" className="text-[10.5px] font-semibold text-slate-600">Pay period</label>
        <select id="timesheet-month" className="erp-select h-8 text-[11px]" value={month} onChange={(event) => setMonth(event.target.value)}>
          {["2026-10", "2026-11", "2026-12"].map((value) => (
            <option key={value} value={value}>{formatMonth(value)}</option>
          ))}
        </select>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            const draft = monthRows.filter((row) => row.status === "Draft");
            if (!draft.length) { store.notify("No draft timesheets remain for this period.", "error"); return; }
            setStatus(draft.map((row) => row.id), "Submitted");
          }}
        >
          Submit drafts
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            store.notify(`Attendance recalculated into ${formatMonth(month)} timesheets (prototype).`);
            store.logActivity("Timesheets", "Recalculated", formatMonth(month), "Timesheets refreshed from attendance register");
          }}
        >
          Recalculate from attendance
        </Button>
      </div>

      <StatGrid className="mb-4">
        <StatCard label="Timesheets" value={monthRows.length} icon={<ClipboardCheck />} sub={formatMonth(month)} />
        <StatCard label="Pending approval" value={pending.length} icon={<Clock3 />} tone="amber" sub="Submitted by supervisors" />
        <StatCard label="Approved" value={monthRows.filter((row) => row.status === "Approved").length} icon={<Check />} tone="green" sub="Locked for payroll" />
        <StatCard label="Total hours" value={monthRows.reduce((sum, row) => sum + row.totalHours, 0)} icon={<Clock3 />} tone="blue" sub={`${monthRows.reduce((sum, row) => sum + row.overtimeHours, 0)} overtime hours`} />
      </StatGrid>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Approval workflow" description="Submitted records require operations review before payroll">
          <div className="flex flex-col gap-2 text-[10.5px] text-slate-600">
            <div className="flex items-center justify-between"><span>Draft</span><strong>{monthRows.filter((r) => r.status === "Draft").length}</strong></div>
            <div className="flex items-center justify-between"><span>Submitted</span><strong>{monthRows.filter((r) => r.status === "Submitted").length}</strong></div>
            <div className="flex items-center justify-between"><span>Approved</span><strong>{monthRows.filter((r) => r.status === "Approved").length}</strong></div>
            <div className="flex items-center justify-between"><span>Rejected</span><strong>{monthRows.filter((r) => r.status === "Rejected").length}</strong></div>
            <p className="mt-1 text-[9.5px] text-slate-400">Rejected timesheets return to the supervisor for correction. Approved records cannot be edited without an audit note.</p>
          </div>
        </Panel>
        <Panel title="Overtime exposure" description="Highest overtime hours in the selected period">
          <div className="flex flex-col gap-1">
            {[...monthRows]
              .sort((a, b) => b.overtimeHours - a.overtimeHours)
              .slice(0, 6)
              .map((row) => (
                <div key={row.id} className="flex items-center justify-between text-[10px] text-slate-600">
                  <span className="truncate">{getWorkerName(workers.find((w) => w.id === row.workerId))}</span>
                  <strong>{row.overtimeHours} hrs</strong>
                </div>
              ))}
          </div>
        </Panel>
      </div>

      <DataTable
        rows={monthRows}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search worker or project…"
        searchFields={(row) => `${getWorkerName(workers.find((w) => w.id === row.workerId))} ${row.status}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Draft", "Submitted", "Approved", "Rejected"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "project", label: "All projects", options: projects.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.projectId === value },
        ]}
        selectable
        bulkActions={(ids, clear) => (
          <>
            <Button size="xs" variant="outline" onClick={() => { setStatus(ids, "Approved"); clear(); }}>Approve</Button>
            <Button size="xs" variant="outline" onClick={() => { setStatus(ids, "Rejected"); clear(); }}>Reject</Button>
            <Button size="xs" variant="outline" onClick={() => { setStatus(ids, "Submitted"); clear(); }}>Submit</Button>
          </>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "Approve", onSelect: () => setStatus([row.id], "Approved") },
              { label: "Reject with note", onSelect: () => { store.update("timesheets", row.id, { status: "Rejected", comments: "Hours do not match attendance register" }); store.notify("Timesheet rejected and returned to supervisor."); } },
              { label: "Return to draft", onSelect: () => setStatus([row.id], "Draft") },
              { label: "Add overtime hours", onSelect: () => { store.update("timesheets", row.id, { overtimeHours: row.overtimeHours + 2, totalHours: row.totalHours + 2 }); store.notify("2 overtime hours added with audit note."); } },
            ]}
          />
        )}
      />
    </div>
  );
}
