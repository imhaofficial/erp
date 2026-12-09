"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Upload, UsersRound, UserCheck, UserX, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { DataTable, type Column } from "@/components/erp/data-table";
import { RowActions } from "@/components/erp/row-actions";
import { ConfirmDialog, FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatDate, formatNumber, getWorkerName, type Worker } from "@/lib/ksa-data";

export function WorkersView() {
  const store = useErp();
  const workers = store.items("workers");
  const designations = store.items("designations");
  const projects = store.items("projects");
  const sites = store.items("sites");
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
  const [editing, setEditing] = useState<Worker | null>(null);
  const [confirmArchive, setConfirmArchive] = useState<Worker | null>(null);
  const [createOpen, setCreateOpen] = useCreateFlag();

  const showForm = open || createOpen;

  const designationOptions = designations.map((row) => ({ value: row.id, label: `${row.title} · ${row.department}` }));
  const projectOptions = projects.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` }));
  const siteOptions = sites.map((row) => ({ value: row.id, label: `${row.code} · ${row.name}` }));
  const clientOptions = clients.map((row) => ({ value: row.id, label: row.name }));

  const fields: FormField[] = useMemo(
    () => [
      { key: "firstName", label: "First name", required: true, section: "Personal information" },
      { key: "lastName", label: "Last name", required: true, section: "Personal information" },
      { key: "nationality", label: "Nationality", required: true, section: "Personal information", options: ["India", "Pakistan", "Bangladesh", "Nepal", "Philippines", "Sri Lanka", "Egypt", "Sudan", "Kenya", "Uganda", "Ethiopia", "Oman"].map((value) => ({ value, label: value })) },
      { key: "dateOfBirth", label: "Date of birth", type: "date", section: "Personal information" },
      {
        key: "designationId",
        label: "Designation",
        type: "select",
        required: true,
        section: "Employment",
        options: designationOptions,
        help: "Determines the department and salary band.",
      },
      { key: "employmentType", label: "Employment type", type: "select", section: "Employment", options: [ "Full time", "Contract", "Part time", "Temporary" ].map((value) => ({ value, label: value })) },
      { key: "workerType", label: "Worker type", type: "select", section: "Employment", options: [{ value: "Manpower", label: "Manpower" }, { value: "Rental", label: "Rental" }] },
      { key: "joiningDate", label: "Joining date", type: "date", required: true, section: "Employment" },
      { key: "mobile", label: "Mobile", type: "tel", required: true, section: "Contact" },
      { key: "email", label: "Email", type: "email", section: "Contact" },
      { key: "iqamaNumber", label: "Iqama", required: true, section: "Documents", placeholder: "784-1990-1234567-1" },
      { key: "iqamaExpiry", label: "Iqama expiry", type: "date", section: "Documents" },
      { key: "passportNumber", label: "Passport number", section: "Documents" },
      { key: "passportExpiry", label: "Passport expiry", type: "date", section: "Documents" },
      { key: "visaExpiry", label: "Visa expiry", type: "date", section: "Documents" },
      { key: "clientId", label: "Client", type: "select", section: "Deployment", options: clientOptions },
      { key: "projectId", label: "Project", type: "select", section: "Deployment", options: projectOptions },
      { key: "siteId", label: "Site", type: "select", section: "Deployment", options: siteOptions },
      { key: "basicSalary", label: "Basic salary", type: "money", section: "Salary & bank", required: true },
      { key: "housingAllowance", label: "Housing allowance", type: "money", section: "Salary & bank" },
      { key: "bankName", label: "Bank", type: "select", section: "Salary & bank", options: ["Al Rajhi Bank", "Riyad Bank", "Saudi National Bank", "Banque Saudi Fransi", "Bank Albilad"].map((value) => ({ value, label: value })) },
      { key: "iban", label: "IBAN", section: "Salary & bank", placeholder: "AE290410239900123456789" },
      { key: "accommodation", label: "Accommodation", section: "Salary & bank" },
      { key: "notes", label: "Notes", type: "textarea", colSpan: 2, section: "Salary & bank" },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [designations, projects, sites, clients],
  );

  const submit = (values: FormValues) => {
    const designation = designations.find((row) => row.id === values.designationId);
    if (editing) {
      store.update("workers", editing.id, {
        ...values,
        basicSalary: Number(values.basicSalary) || 0,
        housingAllowance: Number(values.housingAllowance) || 0,
        department: designation?.department ?? editing.department,
        hourlyRate: Math.round(((Number(values.basicSalary) || 0) / 26 / 8) * 100) / 100,
      });
      store.notify(`${values.firstName} ${values.lastName} updated.`);
      setEditing(null);
      return;
    }
    const id = store.create(
      "workers",
      {
        code: `WRK-${String(10336 + workers.length).padStart(5, "0")}`,
        middleName: "",
        gender: "Male",
        status: "Active",
        department: designation?.department ?? "Civil Works",
        address: "",
        emergencyName: "",
        emergencyRelation: "",
        emergencyPhone: "",
        visaType: "Employment Visa",
        visaNumber: `V-${Math.floor(Math.random() * 900000 + 100000)}`,
        workPermitNumber: "",
        workPermitExpiry: "",
        medicalExpiry: "",
        insuranceProvider: "Oman Insurance",
        insurancePolicy: "",
        insuranceExpiry: "",
        drivingLicence: "",
        transportAllowance: 0,
        foodAllowance: 0,
        siteAllowance: 0,
        hourlyRate: Math.round(((Number(values.basicSalary) || 0) / 26 / 8) * 100) / 100,
        standardHours: 8,
        weeklyDays: 6,
        overtimePolicy: "1.25× after 8 hours",
        salaryType: "Monthly",
        accommodationStatus: "Company provided",
        bankAccountName: `${values.firstName} ${values.lastName}`,
        ...values,
        basicSalary: Number(values.basicSalary) || 0,
        housingAllowance: Number(values.housingAllowance) || 0,
      },
      { label: `${values.firstName} ${values.lastName}` },
    );
    store.notify(`Worker ${values.firstName} ${values.lastName} created.`);
    setCreateOpen(false);
    return id;
  };

  const columns: Column<Worker>[] = [
    {
      key: "worker",
      header: "Worker",
      sortValue: (row) => getWorkerName(row),
      render: (row) => (
        <Link href={`/workers/${row.id}`} className="block min-w-0">
          <strong className="block truncate text-[11px] font-medium text-slate-700">{getWorkerName(row)}</strong>
          <small className="text-[9.5px] text-slate-400">{row.code} · {row.nationality}</small>
        </Link>
      ),
    },
    {
      key: "designation",
      header: "Designation",
      sortValue: (row) => designations.find((d) => d.id === row.designationId)?.title ?? "",
      render: (row) => (
        <span>
          <span className="block text-[10.5px] text-slate-700">{designations.find((d) => d.id === row.designationId)?.title ?? "—"}</span>
          <small className="text-[9px] text-slate-400">{row.department}</small>
        </span>
      ),
    },
    {
      key: "deployment",
      header: "Deployment",
      render: (row) => {
        const project = projects.find((p) => p.id === row.projectId);
        const site = sites.find((s) => s.id === row.siteId);
        return (
          <span>
            <span className="block truncate text-[10.5px] text-slate-700">{project?.name ?? "Unallocated"}</span>
            <small className="text-[9px] text-slate-400">{site?.name ?? "No site"}</small>
          </span>
        );
      },
    },
    { key: "status", header: "Status", sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    { key: "visa", header: "Visa expiry", sortValue: (row) => row.visaExpiry, render: (row) => <span className="tabular-nums text-[10.5px]">{formatDate(row.visaExpiry)}</span> },
    { key: "salary", header: "Basic salary", align: "right", sortValue: (row) => row.basicSalary, render: (row) => <span className="cell-money">{formatNumber(row.basicSalary)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Workers"
        eyebrow="Workforce"
        description="Central workforce register for the selected Saudi entity. Track employment, residency documents, deployment and payroll readiness."
        breadcrumbs={[{ label: "Workforce" }, { label: "Workers" }]}
        exportRows={workers.map((row) => ({ Code: row.code, Name: getWorkerName(row), Nationality: row.nationality, Status: row.status, Visa: row.visaExpiry, Basic: row.basicSalary }))}
        exportName="nizam-workers"
        actions={
          <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}>
            <Plus data-icon="inline-start" /> Add worker
          </Button>
        }
      />

      <StatGrid className="mb-4">
        <StatCard label="Total workers" value={formatNumber(workers.length)} icon={<UsersRound />} sub="Across all projects" />
        <StatCard label="Active" value={formatNumber(workers.filter((w) => w.status === "Active").length)} icon={<UserCheck />} tone="green" sub="Deployed and available" />
        <StatCard label="On leave" value={formatNumber(workers.filter((w) => w.status === "On Leave").length)} icon={<Plane />} tone="amber" sub="Approved absence" />
        <StatCard label="Inactive / archived" value={formatNumber(workers.filter((w) => w.status === "Inactive" || w.status === "Archived").length)} icon={<UserX />} tone="rose" sub="Excluded from payroll" />
      </StatGrid>

      <DataTable
        rows={workers}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search by name, code, nationality…"
        searchFields={(row) => `${getWorkerName(row)} ${row.code} ${row.nationality} ${row.iqamaNumber} ${row.mobile}`}
        filters={[
          { key: "status", label: "All statuses", options: ["Active", "On Leave", "Inactive", "Archived"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
          { key: "designation", label: "All designations", options: designations.map((row) => ({ value: row.id, label: row.title })), match: (row, value) => row.designationId === value },
          { key: "project", label: "All projects", options: projects.map((row) => ({ value: row.id, label: row.name })), match: (row, value) => row.projectId === value },
        ]}
        selectable
        bulkActions={(ids, clear) => (
          <>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("workers", id, { status: "Active" }, { silent: true })); store.notify(`${ids.length} workers set to active.`); clear(); }}>
              Set active
            </Button>
            <Button size="xs" variant="outline" onClick={() => { ids.forEach((id) => store.update("workers", id, { status: "Inactive" }, { silent: true })); store.notify(`${ids.length} workers deactivated.`); clear(); }}>
              Deactivate
            </Button>
            <Button size="xs" variant="outline" onClick={() => { store.notify(`${ids.length} worker records exported.`); clear(); }}>
              <Upload data-icon="inline-start" /> Export selection
            </Button>
          </>
        )}
        rowActions={(row) => (
          <RowActions
            actions={[
              { label: "View profile", href: `/workers/${row.id}` },
              { label: "Edit worker", onSelect: () => { setEditing(row); setOpen(true); } },
              { label: row.status === "Active" ? "Set inactive" : "Set active", onSelect: () => { store.update("workers", row.id, { status: row.status === "Active" ? "Inactive" : "Active" }); store.notify(`${getWorkerName(row)} status updated.`); } },
              { label: "Archive worker", destructive: true, separatorBefore: true, onSelect: () => setConfirmArchive(row) },
            ]}
          />
        )}
      />

      <FormDialog
        open={showForm}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) {
            setEditing(null);
            setCreateOpen(false);
          }
        }}
        title={editing ? `Edit ${getWorkerName(editing)}` : "Add worker"}
        description="All fields marked with * are required. Bank and identity values must be fictional in this prototype."
        fields={fields}
        initial={editing ?? undefined}
        submitLabel={editing ? "Save changes" : "Create worker"}
        size="lg"
        onSubmit={submit}
      />

      <ConfirmDialog
        open={Boolean(confirmArchive)}
        onOpenChange={(value) => !value && setConfirmArchive(null)}
        title="Archive this worker?"
        description={confirmArchive ? `${getWorkerName(confirmArchive)} will be removed from active deployment and excluded from future payroll. Existing history is retained.` : ""}
        confirmLabel="Archive worker"
        onConfirm={() => {
          if (confirmArchive) {
            store.archive(confirmArchive.id);
            store.notify(`${getWorkerName(confirmArchive)} archived.`);
          }
          setConfirmArchive(null);
        }}
      />
    </div>
  );
}
