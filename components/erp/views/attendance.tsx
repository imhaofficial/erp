"use client";

import { useMemo, useState, useEffect } from "react";
import { CalendarCheck2, CalendarDays, Check, CircleAlert, Clock3, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { Panel } from "@/components/erp/panel";
import { useErp } from "@/lib/store";
import { useCreateFlag, useQueryParam } from "@/components/erp/use-query-param";
import { formatDate, getWorkerName, type Attendance } from "@/lib/ksa-data";
import { attendanceRate } from "@/lib/metrics";

const STATUSES = ["Present", "Absent", "Late", "Half day", "Leave", "Holiday", "Week off"] as const;

export function AttendanceView() {
  const store = useErp();
  const attendance = store.items("attendance");
  const workers = store.items("workers");
  const sites = store.items("sites");
  const projects = store.items("projects");
  const [date, setDate] = useState("2026-12-08");
  // Quick-create links from the top bar arrive as `?new=1`.
  const [createRequested, setCreateRequested] = useCreateFlag();
  const [siteParam] = useQueryParam("site");
  const [open, setOpenState] = useState(false);
  const setOpen = (value: boolean) => {
    if (!value) setCreateRequested(false);
    setOpenState(value);
  };
  useEffect(() => {
    if (createRequested) setOpenState(true);
  }, [createRequested]);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const dayRows = useMemo(() => attendance.filter((row) => row.date === date), [attendance, date]);

  const fields: FormField[] = [
    { key: "workerId", label: "Worker", type: "select", required: true, options: workers.map((row) => ({ value: row.id, label: `${getWorkerName(row)} · ${row.code}` })) },
    { key: "date", label: "Date", type: "date", required: true, defaultValue: date },
    { key: "status", label: "Attendance status", type: "select", required: true, options: STATUSES.map((value) => ({ value, label: value })), defaultValue: "Present" },
    { key: "siteId", label: "Site", type: "select", options: sites.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "clockIn", label: "Clock in", type: "text", placeholder: "07:55" },
    { key: "clockOut", label: "Clock out", type: "text", placeholder: "17:05" },
    { key: "regularHours", label: "Regular hours", type: "number", min: 0, step: 0.5, defaultValue: 8 },
    { key: "overtimeHours", label: "Overtime hours", type: "number", min: 0, step: 0.5, defaultValue: 0 },
    { key: "notes", label: "Correction note", type: "textarea", colSpan: 2, help: "Manual entries are recorded in the audit trail." },
  ];

  const submit = (values: FormValues) => {
    const worker = workers.find((row) => row.id === values.workerId);
    if (!worker) return "Select a valid worker.";
    const existing = attendance.find((row) => row.workerId === values.workerId && row.date === values.date);
    const payload = {
      workerId: String(values.workerId),
      date: String(values.date),
      status: String(values.status),
      siteId: String(values.siteId || worker.siteId),
      projectId: sites.find((row) => row.id === (values.siteId || worker.siteId))?.projectId ?? worker.projectId,
      clockIn: String(values.clockIn ?? ""),
      clockOut: String(values.clockOut ?? ""),
      regularHours: Number(values.regularHours) || 0,
      overtimeHours: Number(values.overtimeHours) || 0,
      shift: "Day",
      notes: String(values.notes ?? "Manual correction"),
    };
    if (existing) {
      store.update("attendance", existing.id, payload);
      store.notify(`Attendance corrected for ${getWorkerName(worker)} on ${formatDate(String(values.date))}.`);
    } else {
      store.create("attendance", payload, { label: `${worker.code} ${values.date}` });
      store.notify(`Attendance recorded for ${getWorkerName(worker)}.`);
    }
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Attendance>[] = [
    {
      key: "worker",
      header: "Worker",
      sortValue: (row) => getWorkerName(workers.find((w) => w.id === row.workerId)),
      render: (row) => {
        const worker = workers.find((w) => w.id === row.workerId);
        return (
          <span>
            <strong className="block text-[11px] font-medium text-slate-700">{getWorkerName(worker)}</strong>
            <small className="text-[9.5px] text-slate-400">{worker?.code}</small>
          </span>
        );
      },
    },
    { key: "site", header: "Site", render: (row) => <span className="text-[10px] text-slate-600">{sites.find((s) => s.id === row.siteId)?.name ?? "—"}</span> },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    { key: "clock", header: "Clock in / out", render: (row) => <span className="tabular-nums text-[10px] text-slate-500">{row.clockIn || "—"} → {row.clockOut || "—"}</span> },
    { key: "regular", header: "Regular", align: "right", sortValue: (row) => row.regularHours, render: (row) => <span className="tabular-nums">{row.regularHours}</span> },
    { key: "ot", header: "Overtime", align: "right", sortValue: (row) => row.overtimeHours, render: (row) => <span className="tabular-nums">{row.overtimeHours}</span> },
    { key: "shift", header: "Shift", render: (row) => <span className="text-[10px] text-slate-500">{row.shift}</span> },
  ];

  const trend = useMemo(() => {
    const days = [...new Set(attendance.filter((row) => row.date.startsWith("2026-12")).map((row) => row.date))].sort();
    return days.slice(-10).map((day) => {
      const rows = attendance.filter((row) => row.date === day);
      return {
        day,
        rate: attendanceRate(rows),
        present: rows.filter((row) => row.status === "Present" || row.status === "Late").length,
        absent: rows.filter((row) => row.status === "Absent").length,
      };
    });
  }, [attendance]);

  return (
    <div>
      <PageHeader
        title="Attendance"
        eyebrow="Workforce"
        description="Daily attendance register for the selected entity. Correct entries manually, copy a previous day, or mark a batch from the toolbar."
        breadcrumbs={[{ label: "Workforce" }, { label: "Attendance" }]}
        exportRows={dayRows.map((row) => ({ Worker: getWorkerName(workers.find((w) => w.id === row.workerId)), Date: row.date, Status: row.status, In: row.clockIn, Out: row.clockOut, Regular: row.regularHours, OT: row.overtimeHours }))}
        exportName={`attendance-${date}`}
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Mark attendance</Button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
        <CalendarDays className="size-4 text-teal-700" />
        <label htmlFor="attendance-date" className="text-[10.5px] font-semibold text-slate-600">Register date</label>
        <input
          id="attendance-date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="h-8 rounded-md border border-slate-200 px-2 text-[11px]"
        />
        <span className="text-[10px] text-slate-400">{dayRows.length} records</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const previous = dayRows.length ? dayRows : attendance.filter((row) => row.date === "2026-12-07");
              if (!previous.length) { store.notify("No records to copy.", "error"); return; }
              const copies = previous.map((row) => ({
                ...row,
                id: `att-${date}-${row.workerId}`,
                date,
              }));
              if (!dayRows.length) {
                copies.forEach((row) => store.create("attendance", row, { silent: true }));
                store.notify(`Copied ${copies.length} records into ${formatDate(date)}.`);
              } else {
                store.notify("This date already has attendance records.", "error");
              }
            }}
          >
            Copy previous day
          </Button>
          <Button size="sm" variant="outline" onClick={() => { store.notify(`${dayRows.filter((row) => row.status === "Present").length} present records approved for timesheet roll-up.`); }}>
            <Check data-icon="inline-start" /> Approve register
          </Button>
        </div>
      </div>

      <StatGrid className="mb-4">
        <StatCard label="Records on date" value={dayRows.length} icon={<CalendarCheck2 />} sub={formatDate(date)} />
        <StatCard label="Present" value={dayRows.filter((row) => row.status === "Present" || row.status === "Late").length} icon={<Check />} tone="green" sub={`${dayRows.filter((row) => row.status === "Late").length} late arrivals`} />
        <StatCard label="Absent" value={dayRows.filter((row) => row.status === "Absent").length} icon={<CircleAlert />} tone="rose" sub={`${dayRows.filter((row) => row.status === "Leave").length} on approved leave`} />
        <StatCard label="Overtime hours" value={dayRows.reduce((sum, row) => sum + row.overtimeHours, 0)} icon={<Clock3 />} tone="amber" sub="Certified for payroll" />
      </StatGrid>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <Panel title="Attendance rate trend" description="Last 10 recorded days in December 2026">
          <div className="flex items-end gap-1.5" style={{ height: 120 }}>
            {trend.map((row) => (
              <div key={row.day} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${formatDate(row.day)} · ${row.rate}% present`}>
                <span className="text-[8px] text-slate-400">{row.rate}%</span>
                <span className="w-full rounded-t bg-teal-600/80" style={{ height: `${Math.max(6, row.rate)}%`, maxHeight: 84 }} />
                <span className="text-[8px] text-slate-400">{row.day.slice(8)}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Site coverage" description="Headcount per site on selected date">
          <div className="flex flex-col gap-1">
            {Object.entries(
              dayRows.reduce<Record<string, number>>((acc, row) => {
                const name = sites.find((s) => s.id === row.siteId)?.name ?? "Unassigned";
                acc[name] = (acc[name] ?? 0) + 1;
                return acc;
              }, {}),
            )
              .sort((a, b) => b[1] - a[1])
              .slice(0, 6)
              .map(([name, count]) => (
                <div key={name} className="flex items-center justify-between text-[10px] text-slate-600">
                  <span className="truncate">{name}</span>
                  <strong>{count}</strong>
                </div>
              ))}
          </div>
        </Panel>
      </div>

      <DataTable
        rows={dayRows}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search worker or site…"
        searchFields={(row) => `${getWorkerName(workers.find((w) => w.id === row.workerId))} ${sites.find((s) => s.id === row.siteId)?.name} ${row.status}`}
        filters={[
          { key: "status", label: "All statuses", options: STATUSES.map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "site", label: "All sites", options: sites.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.siteId === value },
          { key: "project", label: "All projects", options: projects.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.projectId === value },
        ]}
        initialFilters={siteParam ? { site: siteParam } : undefined}
        selectable
        bulkActions={(ids, clear) => (
          <>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("attendance", id, { status: "Present", regularHours: 8 }, { silent: true })); store.notify(`${ids.length} records marked present.`); clear(); }}>Mark present</Button>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("attendance", id, { status: "Absent", regularHours: 0 }, { silent: true })); store.notify(`${ids.length} records marked absent.`); clear(); }}>Mark absent</Button>
          </>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "Correct entry", onSelect: () => { setOpen(true); } },
              ...STATUSES.slice(0, 4).map((status) => ({
                label: `Mark ${status.toLowerCase()}`,
                onSelect: () => {
                  store.update("attendance", row.id, { status, regularHours: status === "Present" ? 8 : status === "Half day" ? 4 : 0 });
                  store.notify(`Marked ${status.toLowerCase()}.`);
                },
              })),
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); }}
        title="Mark or correct attendance"
        description="Choose a worker and date. Existing records for that combination are corrected rather than duplicated."
        fields={fields}
        submitLabel="Save attendance"
        size="md"
        onSubmit={submit}
      />
    </div>
  );
}
