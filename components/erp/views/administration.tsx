"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Building2,
  CheckCheck,
  FileCheck2,
  Plus,
  Settings2,
  ShieldCheck,
  Upload,
  UserCheck,
  UserX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { Panel, DataList } from "@/components/erp/panel";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { useErp } from "@/lib/store";
import { formatDate, formatDateTime } from "@/lib/ksa-data";

/* ───────────────────────── Users & roles ───────────────────────── */
const PERMISSIONS = ["view", "create", "edit", "delete", "approve", "export"] as const;
const MATRIX_MODULES = ["Dashboard", "Workers", "Attendance", "Timesheets", "Payroll", "Clients", "Projects", "Invoices", "Vendor bills", "Reports", "Settings"];

export function UsersRolesView() {
  const store = useErp();
  const users = store.items("users");
  const roles = store.items("roles");
  const [tab, setTab] = useState<"users" | "matrix">("users");
  const [open, setOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(roles[0]?.id ?? "");
  const [matrix, setMatrix] = useState<Record<string, Record<string, string[]>> | null>(null);

  const effectiveMatrix = matrix ?? Object.fromEntries(roles.map((role) => [role.id, role.permissions]));
  const role = roles.find((row) => row.id === selectedRole) ?? roles[0];

  const userFields: FormField[] = [
    { key: "name", label: "Full name", required: true },
    { key: "email", label: "Email", type: "email", required: true },
    { key: "phone", label: "Phone", type: "tel" },
    { key: "roleId", label: "Role", type: "select", required: true, options: roles.map((row) => ({ value: row.id, label: row.name })) },
    { key: "status", label: "Status", type: "select", options: ["Active", "Invited", "Suspended"].map((value) => ({ value, label: value })), defaultValue: "Invited" },
  ];

  const roleFields: FormField[] = [
    { key: "name", label: "Role name", required: true },
    { key: "description", label: "Description", type: "textarea", colSpan: 2 },
  ];

  const userColumns: Column<(typeof users)[number]>[] = [
    { key: "name", header: "User", sortValue: (row) => row.name, render: (row) => <span><strong className="block text-[11px] text-slate-700">{row.name}</strong><small className="text-[9.5px] text-slate-400">{row.email}</small></span> },
    { key: "role", header: "Role", sortValue: (row) => roles.find((r) => r.id === row.roleId)?.name ?? "", render: (row) => <span className="text-[10.5px] text-slate-600">{roles.find((r) => r.id === row.roleId)?.name ?? "—"}</span> },
    { key: "phone", header: "Phone", render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{row.phone}</span> },
    { key: "lastActive", header: "Last active", sortValue: (row) => row.lastActive, render: (row) => <span className="text-[10px] text-slate-500">{formatDate(row.lastActive)}</span> },
    { key: "joined", header: "Joined", render: (row) => <span className="text-[10px] text-slate-500">{formatDate(row.joinedAt)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Users & roles"
        eyebrow="Administration"
        description="Workspace users, role assignment and the module permission matrix. Permissions here are presentation only until the backend phase."
        breadcrumbs={[{ label: "Administration" }, { label: "Users & roles" }]}
        exportRows={users.map((row) => ({ Name: row.name, Email: row.email, Role: roles.find((r) => r.id === row.roleId)?.name ?? "", Status: row.status }))}
        exportName="nizam-users"
        actions={
          <>
            <Button size="sm" variant="outline" onClick={() => setRoleOpen(true)}><ShieldCheck data-icon="inline-start" /> New role</Button>
            <Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Invite user</Button>
          </>
        }
      />

      <StatGrid className="mb-4">
        <StatCard label="Users" value={users.length} icon={<UserCheck />} sub={`${users.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Roles" value={roles.length} icon={<ShieldCheck />} tone="blue" sub="Role-based access control" />
        <StatCard label="Invited" value={users.filter((row) => row.status === "Invited").length} icon={<Plus />} tone="amber" sub="Pending acceptance" />
        <StatCard label="Suspended" value={users.filter((row) => row.status === "Suspended").length} icon={<UserX />} tone="rose" sub="Access revoked" />
      </StatGrid>

      <div className="mb-4 segmented-tabs">
        <button type="button" className={tab === "users" ? "selected" : ""} onClick={() => setTab("users")}>Users</button>
        <button type="button" className={tab === "matrix" ? "selected" : ""} onClick={() => setTab("matrix")}>Permission matrix</button>
      </div>

      {tab === "users" ? (
        <DataTable
          rows={users}
          columns={userColumns}
          getRowId={(row) => row.id}
          searchPlaceholder="Search user or role…"
          searchFields={(row) => `${row.name} ${row.email} ${roles.find((r) => r.id === row.roleId)?.name}`}
          filters={[
            { key: "status", label: "All statuses", options: ["Active", "Invited", "Suspended"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
            { key: "role", label: "All roles", options: roles.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.roleId === value },
          ]}
          rowActions={(row) => (
            <RowActions
              actions={[
                { label: "Resend invitation", hidden: row.status !== "Invited", onSelect: () => store.notify(`Invitation resend simulated for ${row.email}.`) },
                { label: row.status === "Active" ? "Suspend access" : "Activate user", onSelect: () => { store.update("users", row.id, { status: row.status === "Active" ? "Suspended" : "Active" }); store.notify(`${row.name} access updated.`); } },
                { label: "Remove user", destructive: true, separatorBefore: true, onSelect: () => { store.remove("users", row.id); store.notify(`${row.name} removed from the workspace.`); } },
              ]}
            />
          )}
        />
      ) : (
        <Panel title="Module permission matrix" description={`Select a role to inspect its module permissions. Editing is prototype-only.`}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label htmlFor="role-select" className="text-[10.5px] font-semibold text-slate-600">Role</label>
            <select id="role-select" className="erp-select h-8 text-[11px]" value={role?.id} onChange={(event) => setSelectedRole(event.target.value)}>
              {roles.map((row) => (<option key={row.id} value={row.id}>{row.name} ({row.users} users)</option>))}
            </select>
            <Button size="sm" variant="outline" onClick={() => { store.update("roles", role.id, { permissions: effectiveMatrix[role.id] }); store.notify(`Permissions saved for ${role.name}.`); }}>Save permissions</Button>
          </div>
          <p className="mb-3 text-[10px] text-slate-500">{role?.description}</p>
          <div className="permission-scroll">
            <table className="permission-table">
              <thead>
                <tr>
                  <th>Module</th>
                  {PERMISSIONS.map((permission) => (<th key={permission}>{permission}</th>))}
                </tr>
              </thead>
              <tbody>
                {MATRIX_MODULES.map((module) => (
                  <tr key={module}>
                    <th>{module}</th>
                    {PERMISSIONS.map((permission) => {
                      const granted = (effectiveMatrix[role.id]?.[module] ?? []).includes(permission);
                      return (
                        <td key={permission}>
                          <label className="permission-check">
                            <input
                              type="checkbox"
                              checked={granted}
                              onChange={() => {
                                setMatrix(() => {
                                  const base = structuredClone(effectiveMatrix);
                                  const current = new Set(base[role.id]?.[module] ?? []);
                                  if (current.has(permission)) current.delete(permission);
                                  else current.add(permission);
                                  base[role.id] = { ...base[role.id], [module]: [...current] };
                                  return base;
                                });
                              }}
                              aria-label={`${role.name} ${permission} ${module}`}
                            />
                          </label>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Invite user"
        description="Invitations are simulated — no email is dispatched in this prototype."
        fields={userFields}
        submitLabel="Send invitation"
        onSubmit={(values: FormValues) => {
          store.create("users", { ...values, lastActive: "2026-12-09", joinedAt: "2026-12-09" }, { label: String(values.name) });
          store.notify(`Invitation recorded for ${values.email}.`);
          return null;
        }}
      />
      <FormDialog
        open={roleOpen}
        onOpenChange={setRoleOpen}
        title="Create role"
        description="Start from a read-only baseline and adjust the matrix afterwards."
        fields={roleFields}
        submitLabel="Create role"
        onSubmit={(values: FormValues) => {
          store.create("roles", {
            ...values,
            users: 0,
            system: false,
            permissions: Object.fromEntries(MATRIX_MODULES.map((module) => [module, ["view"]])),
          }, { label: String(values.name) });
          store.notify(`${values.name} role created with read-only baseline.`);
          return null;
        }}
      />
    </div>
  );
}

/* ───────────────────────── Notifications ───────────────────────── */
export function NotificationsView() {
  const store = useErp();
  const notifications = store.items("notifications");
  const [category, setCategory] = useState("All");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [prefs, setPrefs] = useState({ email: true, inApp: true, digest: "Daily", documents: true, payroll: true, finance: true });

  const filtered = notifications
    .filter((row) => (category === "All" ? true : row.category === category))
    .filter((row) => (onlyUnread ? !row.read : true))
    .sort((a, b) => b.date.localeCompare(a.date));

  const categories = ["All", ...new Set(notifications.map((row) => row.category))];

  return (
    <div>
      <PageHeader
        title="Notifications"
        eyebrow="Administration"
        description="Notification centre with categories, read state and delivery preferences. All reminders are generated locally for the prototype."
        breadcrumbs={[{ label: "Administration" }, { label: "Notifications" }]}
        actions={
          <Button size="sm" variant="outline" onClick={() => { store.markAllNotifications(true); store.notify("All notifications marked as read."); }}>
            <CheckCheck data-icon="inline-start" /> Mark all read
          </Button>
        }
      />
      <StatGrid className="mb-4">
        <StatCard label="Notifications" value={notifications.length} icon={<Bell />} sub={`${notifications.filter((row) => !row.read).length} unread`} />
        <StatCard label="High priority" value={notifications.filter((row) => row.priority === "High").length} icon={<Bell />} tone="rose" sub="Requires action" />
        <StatCard label="Categories" value={categories.length - 1} icon={<Bell />} tone="blue" sub="Documents, payroll, finance…" />
        <StatCard label="Read" value={notifications.filter((row) => row.read).length} icon={<CheckCheck />} tone="green" sub="Reviewed" />
      </StatGrid>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="segmented-tabs">
              {categories.map((value) => (
                <button key={value} type="button" className={category === value ? "selected" : ""} onClick={() => setCategory(value)}>{value}</button>
              ))}
            </div>
            <label className="ml-auto flex items-center gap-1.5 text-[10px] text-slate-600">
              <input type="checkbox" className="erp-checkbox" checked={onlyUnread} onChange={(event) => setOnlyUnread(event.target.checked)} /> Unread only
            </label>
          </div>
          <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
            {filtered.map((row) => (
              <div key={row.id} className={`flex items-start gap-3 border-b border-slate-100 p-3 last:border-0 ${row.read ? "" : "bg-teal-50/30"}`}>
                <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md text-[9px] font-semibold ${row.priority === "High" ? "bg-rose-50 text-rose-600" : "bg-teal-50 text-teal-700"}`}>{row.category.slice(0, 2).toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <strong className="text-[11px] text-slate-700">{row.title}</strong>
                    {!row.read ? <span className="rounded bg-teal-600 px-1 py-0.5 text-[8px] font-semibold uppercase text-white">New</span> : null}
                    <StatusBadge status={row.priority} />
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-500">{row.description}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[9px] text-slate-400">
                    <span>{formatDateTime(row.date)}</span>
                    <Link href={row.href} className="text-teal-700 hover:underline">Open record</Link>
                    <button type="button" className="hover:underline" onClick={() => { store.markNotification(row.id, !row.read); store.notify(row.read ? "Marked unread." : "Marked read."); }}>
                      Mark {row.read ? "unread" : "read"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {!filtered.length ? <p className="p-6 text-center text-[10.5px] text-slate-400">No notifications match this filter.</p> : null}
          </div>
        </div>
        <Panel title="Notification preferences" description="Prototype preference panel">
          <div className="flex flex-col gap-2.5">
            {[
              ["inApp", "In-app notifications"],
              ["email", "Email notifications (simulated)"],
              ["documents", "Document expiry alerts"],
              ["payroll", "Payroll cut-off reminders"],
              ["finance", "Invoice and bill reminders"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between text-[10.5px] text-slate-600">
                {label}
                <input
                  type="checkbox"
                  className="erp-checkbox"
                  checked={Boolean(prefs[key as keyof typeof prefs])}
                  onChange={(event) => setPrefs((current) => ({ ...current, [key]: event.target.checked }))}
                />
              </label>
            ))}
            <label className="mt-1 flex flex-col gap-1 text-[10.5px] text-slate-600">
              Digest frequency
              <select className="erp-select h-8" value={prefs.digest} onChange={(event) => setPrefs((current) => ({ ...current, digest: event.target.value }))}>
                {["Instant", "Daily", "Weekly"].map((value) => (<option key={value} value={value}>{value}</option>))}
              </select>
            </label>
            <Button size="sm" className="mt-1" onClick={() => store.notify("Notification preferences saved for this browser.")}>Save preferences</Button>
            <p className="text-[9px] leading-relaxed text-slate-400">No email or SMS provider is connected. Preferences are stored in the prototype state only.</p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ───────────────────────── Audit logs ───────────────────────── */
export function AuditLogsView() {
  const store = useErp();
  const logs = store.items("auditLogs");
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<(typeof logs)[number] | null>(null);
  const users = [...new Set(logs.map((row) => row.user))];
  const modules = [...new Set(logs.map((row) => row.module))];

  const columns: Column<(typeof logs)[number]>[] = [
    { key: "date", header: "Timestamp", sortValue: (row) => row.date, render: (row) => <span className="whitespace-nowrap tabular-nums text-[10px] text-slate-500">{formatDateTime(row.date)}</span> },
    { key: "user", header: "User", sortValue: (row) => row.user, render: (row) => <span className="text-[10.5px] text-slate-700">{row.user}</span> },
    { key: "action", header: "Action", render: (row) => <StatusBadge status={row.action} /> },
    { key: "module", header: "Module", render: (row) => <span className="text-[10px] text-slate-600">{row.module}</span> },
    { key: "record", header: "Record", render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{row.record}</span> },
    { key: "ip", header: "IP", render: (row) => <span className="text-[9.5px] text-slate-400">{row.ip}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Audit logs"
        eyebrow="Administration"
        description="Immutable activity history of workspace actions. Records captured here cannot be edited or deleted from the interface."
        breadcrumbs={[{ label: "Administration" }, { label: "Audit logs" }]}
        exportRows={logs.map((row) => ({ Timestamp: row.date, User: row.user, Action: row.action, Module: row.module, Record: row.record, IP: row.ip }))}
        exportName="audit-logs"
        actions={<Button size="sm" variant="outline" onClick={() => setOpen(true)}>Activity detail</Button>}
      />
      <StatGrid className="mb-4">
        <StatCard label="Audit entries" value={logs.length} sub="Most recent 400 retained" />
        <StatCard label="Distinct users" value={users.length} tone="blue" sub="Including system actions" />
        <StatCard label="Modules covered" value={modules.length} tone="violet" sub="Workforce, sales, finance" />
        <StatCard label="Today" value={logs.filter((row) => row.date.startsWith("2026-12-09")).length} tone="green" sub="Actions recorded today" />
      </StatGrid>
      <DataTable
        rows={logs}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search user, action, module or record…"
        searchFields={(row) => `${row.user} ${row.action} ${row.module} ${row.record} ${row.details}`}
        filters={[
          { key: "user", label: "All users", options: users.map((value) => ({ value, label: value })), match: (row, value) => row.user === value },
          { key: "module", label: "All modules", options: modules.map((value) => ({ value, label: value })), match: (row, value) => row.module === value },
        ]}
        onRowClick={(row) => { setDetail(row); setOpen(true); }}
        defaultPageSize={20}
      />
      <Panel title="Recent activity" className="mt-4">
        <div className="flex flex-col">
          {logs.slice(0, 6).map((row) => (
            <div key={row.id} className="flex items-start gap-2 border-b border-slate-100 py-1.5 last:border-0">
              <span className="activity-dot mt-1.5" />
              <span className="min-w-0 flex-1">
                <strong className="block text-[10.5px] font-medium text-slate-700">{row.user} · {row.action} · {row.record}</strong>
                <small className="block text-[9.5px] text-slate-400">{row.details} · {formatDateTime(row.date)}</small>
              </span>
            </div>
          ))}
        </div>
      </Panel>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Activity detail"
        description={detail ? `${detail.action} · ${detail.module}` : "Audit record"}
        fields={[]}
        onSubmit={() => null}
      >
        {detail ? (
          <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
            <DataList
              rows={[
                { label: "User", value: detail.user },
                { label: "Action", value: detail.action },
                { label: "Module", value: detail.module },
                { label: "Record", value: detail.record },
                { label: "Timestamp", value: formatDateTime(detail.date) },
                { label: "IP address", value: detail.ip },
                { label: "Details", value: detail.details },
              ]}
            />
          </div>
        ) : null}
      </FormDialog>
    </div>
  );
}

/* ───────────────────────── Company settings ───────────────────────── */
export function CompanySettingsView() {
  const store = useErp();
  const settings = store.settings;
  const [values, setValues] = useState(() => ({ ...settings }));
  const [logo, setLogo] = useState(store.company.logoInitials);

  const set = (key: string, value: string | number | boolean) => setValues((current) => ({ ...current, [key]: value }));

  return (
    <div>
      <PageHeader
        title="Company settings"
        eyebrow="Administration"
        description="Legal identity, VAT registration, payroll defaults, document numbering and localisation for the selected Saudi entity."
        breadcrumbs={[{ label: "Administration" }, { label: "Company settings" }]}
        actions={<Button size="sm" onClick={() => { store.updateSettings(values); store.notify("Company settings saved."); }}>Save settings</Button>}
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-4">
          <Panel title="Company identity" action={<span className="text-[9px] text-slate-400">Fields are fictional</span>}>
            <div className="mb-3 flex flex-wrap items-center gap-3 rounded-md border border-dashed border-slate-300 p-3">
              <span className="grid size-12 place-items-center rounded-md bg-teal-700 text-[16px] font-bold text-white">{logo}</span>
              <div className="min-w-0 flex-1">
                <strong className="block text-[11px] text-slate-700">Company logo</strong>
                <span className="block text-[9.5px] text-slate-400">PNG or SVG, minimum 256px. Stored in this browser session only.</span>
              </div>
              <input id="logo-upload" type="file" accept="image/*" className="sr-only" onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => { setLogo(values.tradeName.slice(0, 2).toUpperCase()); store.notify("Logo loaded for preview (not persisted to disk)."); };
                reader.readAsDataURL(file);
              }} />
              <Button size="sm" variant="outline" onClick={() => document.getElementById("logo-upload")?.click()}><Upload data-icon="inline-start" /> Upload logo</Button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ["legalName", "Legal name"], ["tradeName", "Trade name"], ["trn", "TRN"], ["region", "Region"],
                ["address", "Registered address"], ["poBox", "P.O. Box"], ["phone", "Phone"], ["email", "Accounts email"],
              ].map(([key, label]) => (
                <label key={key} className="flex flex-col gap-1 text-[10.5px] text-slate-600">
                  {label}
                  {key === "region" ? (
                    <select className="erp-select h-8" value={String(values.region)} onChange={(event) => set(key, event.target.value)}>
                      {["Riyadh", "Makkah", "Madinah", "Eastern Province", "Al Qassim", "Asir", "Tabuk", "Hail", "Jazan", "Najran", "Al Bahah", "Al Jouf", "Northern Borders"].map((value) => (<option key={value} value={value}>{value}</option>))}
                    </select>
                  ) : (
                    <input className="h-8 rounded-md border border-slate-200 px-2 text-[11.5px]" value={String(values[key as keyof typeof values] ?? "")} onChange={(event) => set(key, event.target.value)} />
                  )}
                </label>
              ))}
            </div>
          </Panel>

          <Panel title="Financial and payroll defaults">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["currency", "Currency", ["SAR"]], ["dateFormat", "Date format", ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]],
                ["fiscalYearStart", "Fiscal year start", ["01/01", "01/04"]], ["timezone", "Timezone", ["Asia/Riyadh"]],
                ["paymentTerms", "Default payment terms", ["30 days from invoice date", "45 days from invoice date", "60 days from invoice date"]],
                ["wpsProvider", "WPS presentation provider", ["Mock WPS file export (no bank connection)"]],
                ["workingDays", "Working days", ["Sunday – Thursday (5 days)", "Sunday – Thursday (5 days)"]],
                ["weekend", "Weekend", ["Friday & Saturday", "Thursday & Friday"]],
                ["vatRegistration", "VAT registration", ["Registered", "Not registered"]],
              ].map(([key, label, options]) => (
                <label key={String(key)} className="flex flex-col gap-1 text-[10.5px] text-slate-600">
                  {label}
                  <select className="erp-select h-8" value={String(values[key as keyof typeof values])} onChange={(event) => set(key as string, event.target.value)}>
                    {(options as string[]).map((value) => (<option key={value} value={value}>{value}</option>))}
                  </select>
                </label>
              ))}
              {[
                ["vatRate", "VAT rate %"], ["payrollDay", "Payroll processing day"], ["overtimeMultiplier", "Overtime multiplier"], ["annualLeaveDays", "Annual leave days"],
              ].map(([key, label]) => (
                <label key={key} className="flex flex-col gap-1 text-[10.5px] text-slate-600">
                  {label}
                  <input type="number" className="h-8 rounded-md border border-slate-200 px-2 text-[11.5px]" value={Number(values[key as keyof typeof values])} onChange={(event) => set(key, Number(event.target.value))} />
                </label>
              ))}
              <label className="flex items-center gap-2 pt-4 text-[10.5px] text-slate-600">
                <input type="checkbox" className="erp-checkbox" checked={values.arabicDocuments} onChange={(event) => set("arabicDocuments", event.target.checked)} />
                Arabic + English documents
              </label>
            </div>
          </Panel>

          <Panel title="Document numbering" description="Prefixes applied when new records are created">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {store.items("numberingSeries").slice(0, 8).map((row) => (
                <div key={row.id} className="rounded-md border border-slate-200 p-2">
                  <span className="block text-[9px] uppercase tracking-wide text-slate-400">{row.document}</span>
                  <strong className="block text-[11px] tabular-nums text-slate-700">{row.prefix}{String(row.nextNumber).padStart(row.padding, "0")}</strong>
                  <span className="text-[9px] text-slate-400">{row.resetAnnually ? "Resets annually" : "Continuous"}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel title="Document preview">
            <div className="rounded-md border border-slate-200 p-3">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <span className="grid size-8 place-items-center rounded bg-teal-700 text-[11px] font-bold text-white">{logo}</span>
                <div>
                  <strong className="block text-[10px] text-slate-800">{values.legalName}</strong>
                  <span className="text-[8.5px] text-slate-500">TRN {values.trn}</span>
                </div>
              </div>
              <p className="mt-2 text-[8.5px] leading-relaxed text-slate-500">{values.address}, {values.region}, Saudi Arabia<br />{values.phone} · {values.email}</p>
              <p className="mt-2 text-[8px] text-slate-400">Tax Invoice · INV-26-1033 · Payment {values.paymentTerms}</p>
            </div>
          </Panel>
          <Panel title="Current entity">
            <DataList
              rows={[
                { label: "Entity", value: store.company.shortName },
                { label: "Region", value: values.region },
                { label: "Currency", value: values.currency },
                { label: "Timezone", value: values.timezone },
                { label: "VAT", value: `${values.vatRate}%` },
              ]}
            />
            <Button size="sm" variant="outline" className="mt-3 w-full" render={<Link href="/document-settings" />}>
              <FileCheck2 data-icon="inline-start" /> Document settings
            </Button>
            <Button size="sm" className="mt-2 w-full" onClick={() => { store.resetDemoData(); }}>
              Reset demo data
            </Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Document settings ───────────────────────── */
export function DocumentSettingsView() {
  const store = useErp();
  const documentTypes = store.items("documentTypes");
  const numbering = store.items("numberingSeries");
  const holidays = store.items("holidays");
  const [open, setOpen] = useState(false);
  const [series, setSeries] = useState(() => Object.fromEntries(numbering.map((row) => [row.id, row])));

  const fields: FormField[] = [
    { key: "name", label: "Document type", required: true },
    { key: "category", label: "Category", type: "select", required: true, options: ["Identity", "Travel", "Residency", "Employment", "Health", "Insurance", "Licence", "Training"].map((value) => ({ value, label: value })) },
    { key: "numberingPrefix", label: "Numbering prefix" },
    { key: "expiryWarningDays", label: "Expiry warning (days)", type: "number", defaultValue: 30 },
    { key: "required", label: "Mandatory document", type: "checkbox", placeholder: "Required for all workers" },
    { key: "trackExpiry", label: "Track expiry", type: "checkbox", placeholder: "Track expiry dates" },
    { key: "verificationRequired", label: "Verification required", type: "checkbox", placeholder: "HR verification required" },
    { key: "template", label: "Template", type: "select", options: ["Standard compliance", "HR record", "Health record", "Insurance record", "Licence record", "Training record"].map((value) => ({ value, label: value })) },
  ];

  return (
    <div>
      <PageHeader
        title="Document settings"
        eyebrow="Administration"
        description="Document categories, mandatory and expiry-tracking rules, renewal reminder intervals and numbering series for the prototype register."
        breadcrumbs={[{ label: "Administration" }, { label: "Document settings" }]}
        exportRows={documentTypes.map((row) => ({ Name: row.name, Category: row.category, Required: String(row.required), TrackExpiry: String(row.trackExpiry), WarningDays: row.expiryWarningDays, Status: row.status }))}
        exportName="document-settings"
        actions={<Button size="sm" onClick={() => setOpen(true)}><Plus data-icon="inline-start" /> Add document type</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Document types" value={documentTypes.length} icon={<FileCheck2 />} sub={`${documentTypes.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Mandatory" value={documentTypes.filter((row) => row.required).length} icon={<ShieldCheck />} tone="rose" sub="Required for compliance" />
        <StatCard label="Expiry tracked" value={documentTypes.filter((row) => row.trackExpiry).length} icon={<FileCheck2 />} tone="amber" sub="Renewal reminders enabled" />
        <StatCard label="Numbering series" value={numbering.length} icon={<Settings2 />} tone="blue" sub="Invoice, PO, receipt…" />
      </StatGrid>

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="Document types">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-[11px]">
              <thead className="border-b border-slate-200 text-left text-[9px] uppercase tracking-wide text-slate-500">
                <tr><th className="py-1.5">Type</th><th className="py-1.5">Category</th><th className="py-1.5">Required</th><th className="py-1.5">Expiry alert</th><th className="py-1.5">Verification</th><th className="py-1.5">Status</th><th /></tr>
              </thead>
              <tbody>
                {documentTypes.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="py-1.5 text-slate-700">{row.name}</td>
                    <td className="py-1.5 text-[10px] text-slate-500">{row.category}</td>
                    <td className="py-1.5 text-[10px]">{row.required ? "Yes" : "Optional"}</td>
                    <td className="py-1.5 text-[10px] tabular-nums">{row.trackExpiry ? `${row.expiryWarningDays} days` : "—"}</td>
                    <td className="py-1.5 text-[10px]">{row.verificationRequired ? "Required" : "Not required"}</td>
                    <td className="py-1.5"><StatusBadge status={row.status} /></td>
                    <td className="py-1.5 text-right">
                      <button
                        type="button"
                        className="text-[9.5px] text-teal-700 hover:underline"
                        onClick={() => { store.update("documentTypes", row.id, { status: row.status === "Active" ? "Inactive" : "Active" }); store.notify(`${row.name} ${row.status === "Active" ? "deactivated" : "activated"}.`); }}
                      >
                        {row.status === "Active" ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Expiry alert intervals" description="Configured reminder windows for renewal follow-up">
          <div className="flex flex-wrap gap-2">
            {store.settings.documentAlertDays.map((day) => (
              <span key={day} className="rounded-full border border-teal-100 bg-teal-50 px-2 py-0.5 text-[10px] font-medium text-teal-700">{day} days</span>
            ))}
          </div>
          <p className="mt-2 text-[9.5px] leading-relaxed text-slate-400">Alerts surface in the notification centre and the document expiry report. No email or SMS provider is connected in this prototype.</p>
          <div className="mt-3">
            <p className="mb-1 text-[10px] font-semibold text-slate-600">Saudi public holidays (sample)</p>
            <div className="flex flex-col">
              {holidays.map((row) => (
                <div key={row.id} className="flex items-center justify-between border-b border-slate-100 py-1 text-[10px] text-slate-600 last:border-0">
                  <span>{row.name}</span>
                  <span className="tabular-nums text-slate-400">{formatDate(row.date)}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Numbering series" description="Adjust the next number for prototype documents">
        <div className="flex flex-col overflow-hidden rounded-md border border-slate-200">
          {numbering.map((row) => (
            <div key={row.id} className="document-series-row">
              <strong>{row.document}</strong>
              <label>Prefix<input value={series[row.id]?.prefix ?? row.prefix} onChange={(event) => setSeries((current) => ({ ...current, [row.id]: { ...current[row.id], prefix: event.target.value, id: row.id, document: row.document, nextNumber: current[row.id]?.nextNumber ?? row.nextNumber, padding: current[row.id]?.padding ?? row.padding, suffix: current[row.id]?.suffix ?? row.suffix, resetAnnually: row.resetAnnually } }))} /></label>
              <label>Next<input type="number" value={series[row.id]?.nextNumber ?? row.nextNumber} onChange={(event) => setSeries((current) => ({ ...current, [row.id]: { ...current[row.id], nextNumber: Number(event.target.value), id: row.id, document: row.document, prefix: current[row.id]?.prefix ?? row.prefix, padding: current[row.id]?.padding ?? row.padding, suffix: current[row.id]?.suffix ?? row.suffix, resetAnnually: row.resetAnnually } }))} /></label>
              <label>Padding<input type="number" value={series[row.id]?.padding ?? row.padding} onChange={(event) => setSeries((current) => ({ ...current, [row.id]: { ...current[row.id], padding: Number(event.target.value), id: row.id, document: row.document, prefix: current[row.id]?.prefix ?? row.prefix, nextNumber: current[row.id]?.nextNumber ?? row.nextNumber, suffix: current[row.id]?.suffix ?? row.suffix, resetAnnually: row.resetAnnually } }))} /></label>
            </div>
          ))}
        </div>
        <Button
          size="sm"
          className="mt-3"
          onClick={() => {
            Object.values(series).forEach((row) => store.update("numberingSeries", row.id, row, { silent: true }));
            store.notify("Document numbering series saved.");
          }}
        >
          Save numbering
        </Button>
      </Panel>

      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Add document type"
        fields={fields}
        submitLabel="Create document type"
        size="md"
        onSubmit={(values: FormValues) => {
          store.create("documentTypes", { ...values, status: "Active", expiryWarningDays: Number(values.expiryWarningDays) || 30 }, { label: String(values.name) });
          store.notify(`${values.name} document type added.`);
          return null;
        }}
      />
    </div>
  );
}
