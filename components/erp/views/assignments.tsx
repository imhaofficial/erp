"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { BriefcaseBusiness, CircleAlert, Plus, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatDate, getWorkerName, todayISO, type Assignment } from "@/lib/uae-data";

export function AssignmentsView() {
  const store = useErp();
  const assignments = store.items("assignments");
  const workers = store.items("workers");
  const projects = store.items("projects");
  const sites = store.items("sites");
  const contracts = store.items("contracts");
  const clients = store.items("clients");
  // Quick-create links from the top bar arrive as `?new=1`.
  const [createRequested, setCreateRequested] = useCreateFlag();
  const [open, setOpenState] = useState(false);
  const setOpen = (value: boolean) => {
    if (!value) setCreateRequested(false);
    setOpenState(value);
  };
  useEffect(() => {
    if (createRequested) setOpenState(true);
  }, [createRequested]);
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();
  const [error, setError] = useState<string | null>(null);

  const conflicts = useMemo(() => {
    const map = new Map<string, Assignment[]>();
    assignments
      .filter((row) => row.status === "Active" || row.status === "Scheduled")
      .forEach((row) => map.set(row.workerId, [...(map.get(row.workerId) ?? []), row]));
    const flagged = new Set<string>();
    map.forEach((rows, workerId) => {
      if (rows.length > 1) flagged.add(workerId);
    });
    return flagged;
  }, [assignments]);

  const fields: FormField[] = [
    { key: "workerId", label: "Worker", type: "select", required: true, options: workers.map((row) => ({ value: row.id, label: `${getWorkerName(row)} · ${row.code}` })) },
    { key: "clientId", label: "Client", type: "select", required: true, options: clients.map((row) => ({ value: row.id, label: row.name })) },
    { key: "projectId", label: "Project", type: "select", required: true, options: projects.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "siteId", label: "Site", type: "select", required: true, options: sites.map((row) => ({ value: row.id, label: `${row.code} · ${row.name} · ${row.emirate}` })) },
    { key: "contractId", label: "Contract", type: "select", options: contracts.map((row) => ({ value: row.id, label: `${row.contractNo} · ${row.title.slice(0, 34)}` })) },
    { key: "role", label: "Role at project", required: true },
    { key: "shift", label: "Shift", type: "select", options: ["Day", "Night", "General", "Split"].map((value) => ({ value, label: value })) },
    { key: "supervisor", label: "Supervisor" },
    { key: "startDate", label: "Start date", type: "date", required: true, defaultValue: todayISO() },
    { key: "endDate", label: "End date", type: "date", required: true },
    { key: "billingRate", label: "Client billing rate / hour", type: "money" },
    { key: "workerCost", label: "Worker cost / hour", type: "money" },
    { key: "status", label: "Status", type: "select", options: ["Scheduled", "Active", "Completed", "Cancelled"].map((value) => ({ value, label: value })), defaultValue: "Active" },
    { key: "notes", label: "Notes", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    if (values.startDate && values.endDate && String(values.endDate) < String(values.startDate)) {
      return "The assignment end date cannot be before the start date.";
    }
    const overlapping = assignments.find(
      (row) =>
        row.workerId === values.workerId &&
        row.id !== editing?.id &&
        ["Active", "Scheduled"].includes(row.status) &&
        row.startDate <= String(values.endDate) &&
        row.endDate >= String(values.startDate),
    );
    if (overlapping && values.status !== "Cancelled") {
      const worker = workers.find((w) => w.id === values.workerId);
      setError(`${getWorkerName(worker)} already has an overlapping assignment (${overlapping.role}). Choose different dates or cancel the existing assignment.`);
      return null;
    }
    setError(null);
    const payload = {
      ...values,
      billingRate: Number(values.billingRate) || 0,
      workerCost: Number(values.workerCost) || 0,
    };
    if (editing) {
      store.update("assignments", editing.id, payload);
      store.notify("Assignment updated.");
      setEditing(null);
      return null;
    }
    store.create("assignments", payload, { label: String(values.role) });
    store.notify("Assignment created.");
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Assignment>[] = [
    {
      key: "worker",
      header: "Worker",
      sortValue: (row) => getWorkerName(workers.find((w) => w.id === row.workerId)),
      render: (row) => {
        const worker = workers.find((w) => w.id === row.workerId);
        return (
          <Link href={`/workers/${row.workerId}`} className="block">
            <strong className="block text-[11px] font-medium text-slate-700">{getWorkerName(worker)}</strong>
            <small className="text-[9.5px] text-slate-400">{worker?.code} · {row.role}</small>
          </Link>
        );
      },
    },
    {
      key: "project",
      header: "Project / site",
      render: (row) => (
        <span>
          <span className="block truncate text-[10.5px] text-slate-700">{projects.find((p) => p.id === row.projectId)?.name ?? "—"}</span>
          <small className="text-[9px] text-slate-400">{sites.find((s) => s.id === row.siteId)?.name ?? "—"}</small>
        </span>
      ),
    },
    { key: "shift", header: "Shift", render: (row) => <span className="text-[10px] text-slate-600">{row.shift}</span> },
    { key: "supervisor", header: "Supervisor", render: (row) => <span className="text-[10px] text-slate-600">{row.supervisor}</span> },
    {
      key: "dates",
      header: "Period",
      sortValue: (row) => row.startDate,
      render: (row) => <span className="whitespace-nowrap text-[10px] tabular-nums text-slate-600">{formatDate(row.startDate)} → {formatDate(row.endDate)}</span>,
    },
    { key: "rate", header: "Billing / cost", align: "right", render: (row) => <span className="text-[10px] tabular-nums text-slate-600">{row.billingRate} / {row.workerCost}</span> },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span className="flex flex-wrap items-center gap-1">
          <StatusBadge status={row.status} />
          {conflicts.has(row.workerId) ? <span title="Overlapping assignment" className="grid size-4 place-items-center rounded bg-amber-50 text-amber-700"><CircleAlert className="size-3" /></span> : null}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Assignments"
        eyebrow="Workforce"
        description="Deploy workers to projects and sites with shift, supervisor and rate-card control. Overlapping active assignments are flagged automatically."
        breadcrumbs={[{ label: "Workforce" }, { label: "Assignments" }]}
        exportRows={assignments.map((row) => ({ Worker: getWorkerName(workers.find((w) => w.id === row.workerId)), Role: row.role, Project: projects.find((p) => p.id === row.projectId)?.name, Start: row.startDate, End: row.endDate, Status: row.status }))}
        exportName="nizam-assignments"
        actions={<Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus data-icon="inline-start" /> Create assignment</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Assignments" value={assignments.length} icon={<BriefcaseBusiness />} sub={`${assignments.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Workers deployed" value={new Set(assignments.filter((row) => row.status === "Active").map((row) => row.workerId)).size} icon={<UsersRound />} tone="green" sub="Distinct workers on site" />
        <StatCard label="Scheduled" value={assignments.filter((row) => row.status === "Scheduled").length} icon={<BriefcaseBusiness />} tone="amber" sub="Starting soon" />
        <StatCard label="Conflicts detected" value={conflicts.size} icon={<CircleAlert />} tone="rose" sub="Workers with overlapping assignments" />
      </StatGrid>

      {error ? (
        <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">{error}</div>
      ) : null}

      <DataTable
        rows={assignments}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search worker, role, supervisor…"
        searchFields={(row) => `${getWorkerName(workers.find((w) => w.id === row.workerId))} ${row.role} ${row.supervisor} ${row.shift}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Active", "Scheduled", "Completed", "Cancelled"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "project", label: "All projects", options: projects.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.projectId === value },
          { key: "shift", label: "All shifts", options: ["Day", "Night", "General", "Split"].map((value) => ({ value, label: value })), match: (row, value) => row.shift === value },
        ]}
        selectable
        bulkActions={(ids, clear) => (
          <>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("assignments", id, { status: "Active" }, { silent: true })); store.notify(`${ids.length} assignments activated.`); clear(); }}>Activate</Button>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("assignments", id, { status: "Completed" }, { silent: true })); store.notify(`${ids.length} assignments completed.`); clear(); }}>Complete</Button>
          </>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "Edit assignment", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: "Reassign worker", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: "Mark completed", onSelect: () => { store.update("assignments", row.id, { status: "Completed" }); store.notify("Assignment completed."); } },
              { label: "Cancel assignment", destructive: true, separatorBefore: true, onSelect: () => { store.update("assignments", row.id, { status: "Cancelled" }); store.notify("Assignment cancelled."); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); if (!value) { setEditing(null); setError(null); } }}
        title={editing ? "Edit assignment" : "Create assignment"}
        description="Assignments link a worker to a client project and site for a defined period."
        fields={fields}
        initial={editing ?? undefined}
        submitLabel={editing ? "Save assignment" : "Create assignment"}
        size="lg"
        onSubmit={submit}
      />
    </div>
  );
}
