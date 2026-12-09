# Nizam KSA ERP — frontend prototype notes

This repository now ships a Saudi Arabian, frontend-only ERP prototype built on the
existing design system. There is **no backend, database, auth server, payment gateway or
government/bank integration** in this phase. All records are fictional.

## Routes

Every sidebar entry has its own route (deep-linkable, refreshable, back/forward safe).
The shell lives in `app/(erp)/layout.tsx` → `components/erp/shell.tsx`.

| Group | Routes |
| --- | --- |
| Overview | `/dashboard` |
| Workforce | `/workers`, `/worker-documents`, `/designations`, `/assignments`, `/attendance`, `/timesheets`, `/payroll`, `/advances`, `/allowances-deductions` |
| Business | `/clients`, `/projects`, `/sites`, `/contracts`, `/vendors` |
| Sales & Operations | `/quotations`, `/purchase-orders`, `/delivery-notes`, `/invoices`, `/receipts`, `/credit-notes` |
| Finance | `/expenses`, `/vendor-bills`, `/vendor-payments`, `/financial-overview`, `/profitability-reports` |
| Reports | `/workforce-reports`, `/attendance-reports`, `/payroll-reports`, `/client-reports`, `/revenue-reports`, `/outstanding-reports`, `/document-expiry-reports` |
| Administration | `/users-roles`, `/notifications`, `/audit-logs`, `/company-settings`, `/document-settings` |

Detail routes: `/workers/[id]`, `/clients/[id]`, `/projects/[id]`, `/sites/[id]`,
`/contracts/[id]`, `/vendors/[id]`, `/invoices/[id]`, `/quotations/[id]`, and generic
document details for `/purchase-orders/[id]`, `/delivery-notes/[id]`, `/receipts/[id]`,
`/credit-notes/[id]`, `/vendor-bills/[id]`, `/vendor-payments/[id]`, `/expenses/[id]`.

## Data layer

* `lib/ksa-data.ts` — typed domain model (workers, documents, clients, projects, sites,
  contracts, vendors, assignments, attendance, timesheets, payroll, advances, quotations,
  purchase orders, delivery notes, invoices, receipts, credit notes, expenses, vendor
  bills, vendor payments, roles, users, notifications, audit logs, document types,
  numbering series, holidays) plus Saudi formatting helpers (`formatSAR`, `formatDate`,
  `todayISO`, …) and constants (`REGIONS`, `DEFAULT_VAT_RATE` (15), `TIMEZONE` (Asia/Riyadh), `formatHijri`).
* `lib/ksa-seed.ts` — deterministic `buildDemoData()` seed: 3 entities, 96 workers,
  workers' documents, 24 clients/projects/sites, contracts, vendors, assignments,
  attendance, timesheets, payroll lines, advances, sales & purchase documents,
  expenses, bills, payments, roles, users, notifications, audit logs, holidays.
* `lib/store.tsx` — `ErpProvider` / `useErp()` mock service layer with
  `items / find / create / update / remove / archive / updateSettings / notify`,
  audit logging and `localStorage` persistence (`nizam-ksa-erp-v1`).
* `lib/metrics.ts` — derived KPIs: invoice/bill balances, ageing buckets, profit by
  project/client, attendance rate, payroll and VAT summaries, revenue metrics.
* `lib/export.ts` — CSV download, print and mock WPS-style file export.

## Shared components

`components/erp/`: `page-header`, `data-table` (search, filters, sort, pagination,
column visibility, bulk actions), `form` (`FormDialog`, `ConfirmDialog`, `FormField`),
`panel`, `stat-card`, `status-badge`, `detail-layout`, `line-items`,
`document-form`, `document-preview`, `row-actions`, `use-query-param`, and
`primitives` (`EmptyState`, `CurrencyDisplay`, `ActivityTimeline`,
`DocumentUploader`, `DateRangePicker`, `ExportActions`, `FilterChips`).

## Implemented workflows

* Quotation → purchase order conversion (accepted quotations only).
* Invoice creation guarded by the remaining value on a client purchase order;
  the PO `invoiced` figure is incremented.
* Receipts allocate against invoice balance only; invoice settles to `Paid` /
  `Partially paid`. Receipt reversal restores the balance.
* Credit notes capped at the invoice balance; issuing adds to `credited`.
* Vendor payments capped at bill balance; reversals restore it.
* Approval queues for timesheets, expenses, advances and payroll lines, with bulk
  approve/reject and audit entries.
* Printable previews: payslip, quotation, delivery note, invoice, receipt, credit note.
* Reports: filters, KPI cards, charts (recharts), CSV export and print.
* Administration: user invites, role permission matrix (prototype edits), notification
  centre with preferences, audit log browser, company settings (TRN, region, VAT rate,
  numbering, payroll defaults) and document settings (types, expiry windows, holidays).

## Saudi conventions

SAR formatting, configurable VAT (15% standard rate default), DD/MM/YYYY dates with
Hijri preview, `Asia/Riyadh` timezone, 13-region dropdowns, 15-digit VAT registration
number (TRN) handling, Iqama / work permit / passport / medical insurance / visa
document tracking, WPS-oriented payroll presentation with GOSI context (no real WPS
or GOSI transmission), Saudi public holidays (Founding Day, Eid, National Day),
and Arabic + English document support. ZATCA e-invoicing is presented as document
layout only.

## Limitations

* Frontend only: data lives in `localStorage`; clearing site data resets the workspace.
* Sign-in and sign-up create a local demo session — no credentials are sent anywhere.
* Uploads are recorded as file names only; no binary is stored or transmitted.
* Permission-matrix edits and notification preferences are presentation-level.
* No ZATCA e-invoicing transmission, WPS/bank file submission, GOSI or Absher/Muqeem
  government portal integration.
