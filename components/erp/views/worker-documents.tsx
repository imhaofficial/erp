"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { CircleCheck, CircleAlert, FileArchive, ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable, type Column } from "@/components/erp/data-table";
import { FormDialog, type FormField, type FormValues } from "@/components/erp/form";
import { RowActions } from "@/components/erp/row-actions";
import { StatCard, StatGrid } from "@/components/erp/stat-card";
import { StatusBadge } from "@/components/erp/status-badge";
import { useErp } from "@/lib/store";
import { useCreateFlag } from "@/components/erp/use-query-param";
import { formatDate, getWorkerName, todayISO, type WorkerDocument } from "@/lib/uae-data";
import { documentBucket } from "@/lib/metrics";

export function WorkerDocumentsView() {
  const store = useErp();
  const documents = store.items("workerDocuments");
  const workers = store.items("workers");
  const documentTypes = store.items("documentTypes");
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
  const [createOpen, setCreateOpen] = useCreateFlag();
  const [queue, setQueue] = useState<string[]>([]);

  const buckets = useMemo(() => {
    const counts = { Expired: 0, "7 days": 0, "30 days": 0, "60 days": 0, Valid: 0 };
    documents.forEach((doc) => {
      counts[documentBucket(doc)] += 1;
    });
    return counts;
  }, [documents]);

  const fields: FormField[] = [
    { key: "workerId", label: "Worker", type: "select", required: true, options: workers.map((row) => ({ value: row.id, label: `${getWorkerName(row)} · ${row.code}` })) },
    { key: "type", label: "Document type", type: "select", required: true, options: documentTypes.map((row) => ({ value: row.name, label: row.name })) },
    { key: "number", label: "Document number", required: true },
    { key: "issueDate", label: "Issue date", type: "date" },
    { key: "expiryDate", label: "Expiry date", type: "date", required: true },
    { key: "status", label: "Verification status", type: "select", options: ["Valid", "Expiring soon", "Expired", "Pending verification"].map((value) => ({ value, label: value })), defaultValue: "Pending verification" },
    { key: "fileName", label: "File name", placeholder: "scan-2026.pdf" },
    { key: "notes", label: "Notes", type: "textarea", colSpan: 2 },
  ];

  const submit = (values: FormValues) => {
    const type = documentTypes.find((row) => row.name === values.type);
    store.create(
      "workerDocuments",
      {
        ...values,
        category: type?.category ?? "General",
        verifiedBy: values.status === "Valid" ? "HR Desk" : "",
        uploadedAt: todayISO(),
      },
      { label: String(values.number) },
    );
    store.notify(`Document ${values.type} recorded for the selected worker.`);
    setCreateOpen(false);
    return null;
  };

  const columns: Column<WorkerDocument>[] = [
    {
      key: "worker",
      header: "Worker",
      sortValue: (row) => getWorkerName(workers.find((w) => w.id === row.workerId)),
      render: (row) => {
        const worker = workers.find((w) => w.id === row.workerId);
        return (
          <Link href={`/workers/${row.workerId}?tab=documents`} className="block">
            <strong className="block text-[11px] font-medium text-slate-700">{getWorkerName(worker)}</strong>
            <small className="text-[9.5px] text-slate-400">{worker?.code} · {worker?.nationality}</small>
          </Link>
        );
      },
    },
    {
      key: "type",
      header: "Document",
      sortValue: (row) => row.type,
      render: (row) => (
        <span>
          <span className="block text-[10.5px] text-slate-700">{row.type}</span>
          <small className="text-[9px] text-slate-400">{row.category}</small>
        </span>
      ),
    },
    { key: "number", header: "Number", render: (row) => <span className="text-[10px] tabular-nums text-slate-500">{row.number}</span> },
    { key: "expiry", header: "Expiry", sortValue: (row) => row.expiryDate, render: (row) => <span className="tabular-nums text-[10.5px]">{formatDate(row.expiryDate)}</span> },
    { key: "bucket", header: "Renewal window", sortValue: (row) => row.expiryDate, render: (row) => <StatusBadge status={documentBucket(row)} /> },
    { key: "status", header: "Verification", render: (row) => <StatusBadge status={row.status} /> },
    { key: "verified", header: "Verified by", render: (row) => <span className="text-[10px] text-slate-500">{row.verifiedBy || "Unverified"}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Worker documents"
        eyebrow="Workforce"
        description="Compliance register for Emirates ID, passport, residency visa, labour card, medical certificate and health insurance. Filters mirror the renewal windows used by HR."
        breadcrumbs={[{ label: "Workforce" }, { label: "Worker documents" }]}
        exportRows={documents.map((row) => ({ Worker: getWorkerName(workers.find((w) => w.id === row.workerId)), Type: row.type, Number: row.number, Expiry: row.expiryDate, Status: row.status }))}
        exportName="nizam-worker-documents"
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Upload data-icon="inline-start" /> Register document
          </Button>
        }
      />

      <StatGrid className="mb-4">
        <StatCard label="Documents on file" value={documents.length} icon={<FileArchive />} sub={`${documentTypes.length} document types configured`} />
        <StatCard label="Valid" value={buckets.Valid} icon={<CircleCheck />} tone="green" sub="No action required" />
        <StatCard label="Expiring ≤ 30 days" value={buckets["7 days"] + buckets["30 days"]} icon={<CircleAlert />} tone="amber" sub={`${buckets["7 days"]} within 7 days`} />
        <StatCard label="Expired" value={buckets.Expired} icon={<ShieldCheck />} tone="rose" sub="Immediate renewal required" />
      </StatGrid>

      <div
        className="document-dropzone mb-4"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const files = [...event.dataTransfer.files].map((file) => file.name);
          if (files.length) {
            setQueue((current) => [...files, ...current]);
            store.notify(`${files.length} file(s) queued for the prototype document register.`);
          }
        }}
      >
        <span className="document-drop-icon"><Upload /></span>
        <div>
          <strong>Drag and drop renewed compliance documents</strong>
          <span>or <button type="button" onClick={() => document.getElementById("document-upload-input")?.click()}>browse files</button> to stage them in this browser session</span>
          <small>PDF, JPG or PNG · files are not uploaded anywhere in this frontend prototype</small>
        </div>
        <input
          id="document-upload-input"
          type="file"
          multiple
          className="sr-only"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])].map((file) => file.name);
            setQueue((current) => [...files, ...current]);
            if (files.length) store.notify(`${files.length} file(s) queued.`);
          }}
        />
        <Button size="sm" variant="outline" onClick={() => document.getElementById("document-upload-input")?.click()}>Choose files</Button>
      </div>

      {queue.length ? (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border border-teal-100 bg-teal-50/60 px-3 py-2 text-[10.5px] text-teal-800">
          <strong>Upload queue ({queue.length}):</strong>
          {queue.slice(0, 6).map((name) => (
            <span key={name} className="rounded bg-white px-1.5 py-0.5 text-[9.5px] text-teal-700">{name}</span>
          ))}
          <button type="button" className="ml-auto text-[9.5px] underline" onClick={() => setQueue([])}>Clear queue</button>
        </div>
      ) : null}

      <DataTable
        rows={documents}
        columns={columns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search document number, worker or type…"
        searchFields={(row) => `${getWorkerName(workers.find((w) => w.id === row.workerId))} ${row.type} ${row.number} ${row.category}`}
        filters={[
          {
            key: "window",
            label: "Renewal window",
            options: ["Expired", "7 days", "30 days", "60 days", "Valid"].map((value) => ({ value, label: value })),
            match: (row, value) => documentBucket(row) === value,
          },
          { key: "type", label: "Document type", options: documentTypes.map((row) => ({ value: row.name, label: row.name })), match: (row, value) => row.type === value },
          { key: "status", label: "Verification", options: ["Valid", "Expiring soon", "Expired", "Pending verification"].map((value) => ({ value, label: value })), match: (row, value) => row.status === value },
        ]}
        selectable
        bulkActions={(ids, clear) => (
          <Button
            size="xs"
            variant="outline"
            onClick={() => {
              ids.forEach((id) => store.update("workerDocuments", id, { status: "Valid", verifiedBy: "HR Desk" }, { silent: true }));
              store.notify(`${ids.length} documents marked verified.`);
              clear();
            }}
          >
            Mark verified
          </Button>
        )}
        rowActions={(row) => {
          const worker = workers.find((w) => w.id === row.workerId);
          return (
            <RowActions
              actions={[
                { label: "Open worker profile", hidden: !worker, href: `/workers/${worker?.id ?? ""}?tab=documents` },
                { label: "Download document", onSelect: () => store.notify(`${row.fileName} is a placeholder file in this prototype — no binary is stored.`) },
                { label: "Mark verified", onSelect: () => { store.update("workerDocuments", row.id, { status: "Valid", verifiedBy: "HR Desk" }); store.notify(`${row.type} verified.`); } },
                { label: "Flag for renewal", onSelect: () => { store.update("workerDocuments", row.id, { status: "Pending verification", notes: "Renewal flagged by HR" }); store.notify(`${row.type} flagged for renewal.`); } },
                { label: "Delete record", destructive: true, separatorBefore: true, onSelect: () => { store.remove("workerDocuments", row.id); store.notify("Document record removed."); } },
              ]}
            />
          );
        }}
      />

      <FormDialog
        open={open || createOpen}
        onOpenChange={(value) => {
          setOpen(value);
          setCreateOpen(value);
        }}
        title="Register worker document"
        description="Record a document number and expiry date. Files stay in this browser session only."
        fields={fields}
        submitLabel="Register document"
        onSubmit={submit}
        size="md"
      />
    </div>
  );
}
