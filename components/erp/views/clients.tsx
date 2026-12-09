"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Building2, CircleDollarSign, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { clientBalance } from "@/lib/metrics";
import { formatSAR, type Client, REGIONS } from "@/lib/ksa-data";

export function ClientsView() {
  const store = useErp();
  const clients = store.items("clients");
  const projects = store.items("projects");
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
  const [editing, setEditing] = useState<Client | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const fields: FormField[] = [
    { key: "name", label: "Client name", required: true, colSpan: 2 },
    { key: "type", label: "Client type", type: "select", options: [{ value: "Company", label: "Company" }, { value: "Individual", label: "Individual" }], defaultValue: "Company" },
    { key: "code", label: "Client code", placeholder: "CL-015" },
    { key: "contactPerson", label: "Contact person", required: true },
    { key: "contactTitle", label: "Contact title" },
    { key: "phone", label: "Phone", type: "tel", required: true },
    { key: "email", label: "Email", type: "email" },
    { key: "trn", label: "TRN", placeholder: "100xxxxxxxxxx0003", help: "15-digit Saudi VAT registration Number." },
    { key: "region", label: "Region", type: "select", required: true, options: REGIONS.map((value) => ({ value, label: value })) },
    { key: "paymentTerms", label: "Payment terms", type: "select", options: ["30 days", "45 days", "60 days", "90 days", "Advance"].map((value) => ({ value, label: value })) },
    { key: "creditLimit", label: "Credit limit", type: "money" },
    { key: "classification", label: "Classification", type: "select", options: ["Platinum", "Gold", "Silver", "Standard"].map((value) => ({ value, label: value })) },
    { key: "status", label: "Status", type: "select", options: [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }], defaultValue: "Active" },
    { key: "billingAddress", label: "Billing address", colSpan: 2 },
    { key: "notes", label: "Notes", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    const payload = { ...values, creditLimit: Number(values.creditLimit) || 0 };
    if (editing) {
      store.update("clients", editing.id, payload);
      store.notify(`${values.name} updated.`);
      setEditing(null);
      return null;
    }
    store.create("clients", { code: `CL-${String(clients.length + 1).padStart(3, "0")}`, ...payload }, { label: String(values.name) });
    store.notify(`${values.name} added to the client directory.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<Client>[] = [
    {
      key: "name",
      header: "Client",
      sortValue: (row) => row.name,
      render: (row) => (
        <Link href={`/clients/${row.id}`} className="block">
          <strong className="block text-[11px] font-medium text-slate-700">{row.name}</strong>
          <small className="text-[9.5px] text-slate-400">{row.code} · {row.region}</small>
        </Link>
      ),
    },
    { key: "contact", header: "Contact", render: (row) => (<span><span className="block text-[10.5px] text-slate-700">{row.contactPerson}</span><small className="text-[9px] text-slate-400">{row.phone}</small></span>) },
    { key: "className", header: "Class", render: (row) => <span className="text-[10px] font-medium text-slate-600">{row.classification}</span> },
    { key: "projects", header: "Projects", align: "right", sortValue: (row) => projects.filter((p) => p.clientId === row.id).length, render: (row) => <span className="tabular-nums">{projects.filter((p) => p.clientId === row.id).length}</span> },
    { key: "terms", header: "Terms", render: (row) => <span className="text-[10px] text-slate-600">{row.paymentTerms}</span> },
    { key: "balance", header: "Outstanding", align: "right", sortValue: (row) => clientBalance(store.data, row.id), render: (row) => <span className="font-semibold tabular-nums text-slate-800">{formatSAR(clientBalance(store.data, row.id))}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Clients"
        eyebrow="Business"
        description="Client master data with Saudi VAT registration, billing address, credit limits and receivable exposure across projects and invoices."
        breadcrumbs={[{ label: "Business" }, { label: "Clients" }]}
        exportRows={clients.map((row) => ({ Code: row.code, Name: row.name, Region: row.region, TRN: row.trn, Terms: row.paymentTerms, Outstanding: clientBalance(store.data, row.id), Status: row.status }))}
        exportName="nizam-clients"
        actions={<Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus data-icon="inline-start" /> Add client</Button>}
      />

      <StatGrid className="mb-4">
        <StatCard label="Clients" value={clients.length} icon={<Building2 />} sub={`${clients.filter((row) => row.status === "Active").length} active`} />
        <StatCard label="Platinum / Gold" value={clients.filter((row) => ["Platinum", "Gold"].includes(row.classification)).length} icon={<Star />} tone="amber" sub="Priority accounts" />
        <StatCard label="Active projects" value={projects.filter((row) => row.status === "Active").length} icon={<Building2 />} tone="blue" sub="Linked to clients" />
        <StatCard label="Receivables" value={formatSAR(clients.reduce((sum, row) => sum + clientBalance(store.data, row.id), 0))} icon={<CircleDollarSign />} tone="rose" sub="Outstanding across all clients" />
      </StatGrid>

      <DataTable
        rows={clients}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search client name, code, TRN or contact…"
        searchFields={(row) => `${row.name} ${row.code} ${row.trn} ${row.contactPerson} ${row.region}`}
        filters={[
          { key: "status", label: "All statuses", options: [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }], match: (row, value) => row.status === value },
          { key: "region", label: "All regions", options: REGIONS.map((value) => ({ value, label: value })), match: (row, value) => row.region === value },
          { key: "class", label: "All classes", options: ["Platinum", "Gold", "Silver", "Standard"].map((value) => ({ value, label: value })), match: (row, value) => row.classification === value },
        ]}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View client", href: `/clients/${row.id}` },
              { label: "Edit client", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: "Create invoice", href: `/invoices?new=1&client=${row.id}` },
              { label: "View projects", href: `/projects?client=${row.id}` },
              { label: row.status === "Active" ? "Deactivate" : "Activate", onSelect: () => { store.update("clients", row.id, { status: row.status === "Active" ? "Inactive" : "Active" }); store.notify(`${row.name} ${row.status === "Active" ? "deactivated" : "activated"}.`); } },
            ]}
          />
        )}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => { setOpen(value); setCreateOpen(value); if (!value) setEditing(null); }}
        title={editing ? `Edit ${editing.name}` : "Add client"}
        description="TRNs, contacts and addresses are fictional in this prototype."
        fields={fields}
        initial={editing ?? undefined}
        submitLabel={editing ? "Save changes" : "Create client"}
        size="lg"
        onSubmit={submit}
      />
    </div>
  );
}
