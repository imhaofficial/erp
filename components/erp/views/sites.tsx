"use client";

import { useState } from "react";
import Link from "next/link";
import { HardHat, MapPin, Plus, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatDate, todayISO, EMIRATES, type Site } from "@/lib/uae-data";
import { useQueryParam } from "@/components/erp/use-query-param";

export function SitesView() {
  const store = useErp();
  const [deepLink] = useQueryParam("project");
  const sites = store.items("sites");
  const projects = store.items("projects");
  const clients = store.items("clients");
  const workers = store.items("workers");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Site | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "name", label: "Site name", required: true },
    { key: "projectId", label: "Project", type: "select", required: true, options: projects.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` })) },
    { key: "emirate", label: "Emirate", type: "select", required: true, options: EMIRATES.map((value) => ({ value, label: value })) },
    { key: "location", label: "Location", required: true },
    { key: "supervisor", label: "Site supervisor", required: true },
    { key: "contactPhone", label: "Contact phone", type: "tel" },
    { key: "headcount", label: "Planned headcount", type: "number", min: 0 },
    { key: "shift", label: "Shift", type: "select", options: ["Day", "Night", "General"].map((value) => ({ value, label: value })) },
    { key: "startDate", label: "Mobilisation date", type: "date", defaultValue: todayISO() },
    { key: "status", label: "Status", type: "select", options: ["Active", "Inactive", "Completed"].map((value) => ({ value, label: value })), defaultValue: "Active" },
  ];

  const submit = (values: FormValues) => {
    const project = projects.find((row) => row.id === values.projectId);
    const payload = {
      ...values,
      clientId: project?.clientId ?? "",
      headcount: Number(values.headcount) || 0,
    };
    if (editing) {
      store.update("sites", editing.id, payload);
      store.notify(`${values.name} updated.`);
      setEditing(null);
      return null;
    }
    store.create("sites", { code: `ST-${827 + sites.length}`, ...payload }, { label: String(values.name) });
    store.notify(`${values.name} created.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Site>[] = [
    {
      key: "name",
      header: "Site",
      sortValue: (row) => row.name,
      render: (row) => (
        <Link href={`/sites/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.name}</strong>
          <small className="text-[9.5px] text-slate-400">{row.code} · {row.location}, {row.emirate}</small>
        </Link>
      ),
    },
    { key: "project", header: "Project", render: (row) => <span className="block max-w-[180px] truncate text-[10px] text-slate-600">{projects.find((p) => p.id === row.projectId)?.name ?? "—"}</span> },
    { key: "client", header: "Client", render: (row) => <span className="block max-w-[160px] truncate text-[10px] text-slate-500">{clients.find((c) => c.id === row.clientId)?.name ?? "—"}</span> },
    { key: "supervisor", header: "Supervisor", render: (row) => <span className="text-[10px] text-slate-600">{row.supervisor}</span> },
    { key: "workers", header: "Workers", align: "right", sortValue: (row) => workers.filter((w) => w.siteId === row.id).length, render: (row) => <span className="tabular-nums">{workers.filter((w) => w.siteId === row.id).length} / {row.headcount}</span> },
    { key: "shift", header: "Shift", render: (row) => <span className="text-[10px] text-slate-600">{row.shift}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Sites"
        eyebrow="Business"
        description="Work locations tied to projects with supervisors, planned headcount, shifts and daily attendance context."
        breadcrumbs={[{ label: "Business" }, { label: "Sites" }]}
        exportRows={sites.map((row) => ({ Code: row.code, Site: row.name, Project: projects.find((p) => p.id === row.projectId)?.name, Emirate: row.emirate, Status: row.status }))}
        exportName="nizam-sites"
        actions={<Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus data-icon="inline-start" /> Add site</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Sites" value={sites.length} icon={<HardHat />} sub={`${sites.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Emirates covered" value={new Set(sites.map((row) => row.emirate)).size} icon={<MapPin />} tone="blue" sub="Across the UAE" />
        <StatCard label="Workers deployed" value={workers.filter((w) => w.siteId).length} icon={<UsersRound />} tone="green" sub="Assigned to a site" />
        <StatCard label="Planned headcount" value={sites.reduce((sum, row) => sum + row.headcount, 0)} icon={<UsersRound />} tone="amber" sub="Across active sites" />
      </StatGrid>

      <DataTable
        rows={sites}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search site, project or supervisor…"
        searchFields={(row) => `${row.name} ${row.code} ${row.location} ${row.supervisor} ${row.emirate}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Active", "Inactive", "Completed"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "emirate", label: "All emirates", options: EMIRATES.map((value) => ({ value, label: value })), match: (row, value) => row.emirate === value },
          { key: "project", label: "All projects", options: projects.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.projectId === value },
        ]}
        initialFilters={deepLink ? { "project": deepLink } : undefined}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View site", href: `/sites/${row.id}` },
              { label: "Edit site", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: "View attendance", href: `/attendance?site=${row.id}` },
              { label: "Deactivate site", destructive: true, onSelect: () => { store.update("sites", row.id, { status: "Inactive" }); store.notify(`${row.name} deactivated.`); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); if (!value) setEditing(null); }}
        title={editing ? `Edit ${editing.name}` : "Add site"}
        fields={fields}
        initial={editing ?? undefined}
        submitLabel={editing ? "Save changes" : "Create site"}
        size="md"
        onSubmit={submit}
      />

      <p className="mt-3 text-[9.5px] text-slate-400">
        Latest mobilisation: {formatDate(sites.map((row) => row.startDate).sort().at(-1) ?? "")}
      </p>
    </div>
  );
}
