"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleDot,
  FileCheck2,
  UsersRound,
  WalletCards,
  CalendarCheck2,
  Building2,
  Receipt,
  ShieldCheck,
  Clock3,
  HardHat,
} from "lucide-react";

/* ─── Data ───────────────────────────────────────────── */

const sections = [
  {
    id: "01",
    label: "Workforce",
    items: [
      "Workers",
      "Worker Documents",
      "Designations",
      "Assignments",
      "Attendance",
      "Timesheets",
      "Payroll",
      "Advances",
      "Allowances & Deductions",
    ],
  },
  {
    id: "02",
    label: "Business",
    items: ["Clients", "Projects", "Sites", "Contracts", "Vendors"],
  },
  {
    id: "03",
    label: "Sales & Operations",
    items: [
      "Quotations",
      "Client Purchase Orders",
      "Delivery Notes",
      "Invoices",
      "Receipts",
      "Credit Notes",
    ],
  },
  {
    id: "04",
    label: "Finance",
    items: [
      "Expenses",
      "Vendor Bills",
      "Vendor Payments",
      "Financial Overview",
      "Profitability Reports",
    ],
  },
];

const siteLinks = [
  { label: "Modules", href: "#modules" },
  { label: "Compliance", href: "#compliance" },
  { label: "About", href: "/about" },
  { label: "Partners", href: "/partners" },
];

/** Marketing module names → live workspace routes. */
const moduleRoutes: Record<string, string> = {
  "Allowances & Deductions": "/allowances-deductions",
  "Client Purchase Orders": "/purchase-orders",
};

const moduleHref = (item: string) =>
  moduleRoutes[item] ?? `/${item.toLowerCase().replaceAll(" ", "-")}`;

const stats = [
  { value: "37", label: "modular workspaces", mono: true },
  {
    value: "AED",
    label: "native UAE dirham, 5% VAT, and Arabic-ready tax invoicing",
    mono: true,
  },
  {
    value: "8",
    label: "compliance document types tracked per worker",
    mono: true,
  },
  {
    value: "1",
    label: "system of record for workforce and finance",
    mono: true,
  },
];

const sampleWorkers = [
  {
    name: "Ahmed Al-Farsi",
    code: "WRK-0142",
    trade: "Site Supervisor",
    emiratesId: "2027-03-14",
    status: "Active",
    project: "Marina Towers",
  },
  {
    name: "Rajan Kumar",
    code: "WRK-0087",
    trade: "Steel Fixer",
    emiratesIdLine: "2026-12-02",
    status: "Expiring",
    project: "Marina Towers",
  },
  {
    name: "Mohammed Saleh",
    code: "WRK-0210",
    trade: "MEP Technician",
    emiratesIdLine: "2027-08-19",
    status: "Active",
    project: "Red Sea Villas",
  },
];

const samplePayroll = {
  month: "November 2026",
  run: "PAY-2026-11",
  lines: 42,
  gross: "AED 218,400",
  deductions: "AED 12,150",
  net: "AED 206,250",
  status: "Ready for bank file",
};

/* ─── Primitives ─────────────────────────────────────── */

function Rule({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4 py-6">
      <span className="font-mono text-[11px] tracking-[0.14em] text-teal-800/70">
        {label}
      </span>
      <span className="h-px flex-1 bg-stone-200" />
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────── */

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  function getDubaiTime(): string {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dubai",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false, // 24-hour format, matching your UI
    }).format(new Date());
  }
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 antialiased selection:bg-teal-800 selection:text-white">
      {/* ── Nav ─────────────────────────────────────── */}
      <header
        className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
          scrolled
            ? "border-stone-200 bg-[#faf9f6]/90 backdrop-blur"
            : "border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-teal-900 text-[15px] font-semibold text-white">
              N
            </span>
            <span className="hidden flex-col leading-none sm:flex">
              <strong className="text-[15px] font-semibold tracking-tight text-stone-900">
                Nizam
              </strong>
              <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-stone-500">
                Workforce ERP · UAE
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {siteLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-[13px] text-stone-600 transition-colors hover:text-stone-900"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden rounded-md px-3 py-2 text-[13px] text-stone-700 transition-colors hover:bg-stone-100 sm:block"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-1.5 rounded-md bg-teal-900 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-teal-800"
            >
              Open workspace
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1140px] px-6 lg:px-10">
        {/* ── Hero ──────────────────────────────────── */}
        <section className="grid grid-cols-1 gap-12 pb-16 pt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-3 lg:pt-16">
          {/* Left: editorial type */}
          <div>
            <div className="mb-8 flex items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal-800">
                Nizam ERP
              </span>
              <span className="h-px w-8 bg-teal-800/40" />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone-400">
                Dubai · 2026
              </span>
            </div>

            <h1 className="max-w-[19ch] text-[42px] font-medium leading-[1.02] tracking-[-0.03em] text-stone-900 sm:text-[56px] lg:text-[64px]">
              Run the workforce.
              <br />
              <span className="text-teal-900">Not the spreadsheets.</span>
            </h1>

            <p className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-stone-600">
              Nizam is the operating system for UAE workforce and rental
              businesses — one place for workers, documents, timesheets,
              payroll, contracts, invoices, and cash. Built for the way
              operations actually run on site.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-2 rounded-md bg-stone-900 px-5 py-3 text-[13px] font-medium text-white transition-colors hover:bg-stone-800"
              >
                Enter the workspace
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#modules"
                className="inline-flex items-center gap-2 rounded-md border border-stone-300 px-5 py-3 text-[13px] font-medium text-stone-800 transition-colors hover:border-stone-400 hover:bg-white"
              >
                Browse 34 modules
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-10 flex items-center gap-6 border-t border-stone-200 pt-6 text-[12px] text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-teal-700" /> UAE VAT
                invoicing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-teal-700" /> Emirates ID & passport
                tracking
              </span>
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <Check className="h-3.5 w-3.5 text-teal-700" /> AED native
              </span>
            </div>
          </div>

          {/* Right: functional UI fragment, not a mockup frame */}
          <div className="relative">
            <div
              className="absolute -inset-px rounded-xl bg-gradient-to-b from-stone-200 to-transparent"
              aria-hidden
            />
            <div className="relative rounded-xl border border-stone-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-24px_rgba(15,118,110,0.18)]">
              {/* window chrome */}
              <div className="flex items-center justify-between border-b border-stone-100 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-stone-200" />
                  <span className="h-2 w-2 rounded-full bg-stone-200" />
                  <span className="h-2 w-2 rounded-full bg-stone-200" />
                  <span className="ml-3 font-mono text-[10px] tracking-wide text-stone-400">
                    workspace / workers
                  </span>
                </div>
                <span className="font-mono text-[10px] text-stone-400">
                  {" "}
                  {getDubaiTime()} GST
                </span>
              </div>

              {/* toolbar */}
              <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <UsersRound className="h-4 w-4 text-teal-800" />
                  <span className="text-[13px] font-medium text-stone-800">
                    Workers
                  </span>
                  <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] text-stone-600">
                    142
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded border border-stone-200 px-2 py-1 font-mono text-[10px] text-stone-500">
                    Filter
                  </span>
                  <span className="rounded bg-teal-900 px-2 py-1 font-mono text-[10px] text-white">
                    + Add
                  </span>
                </div>
              </div>

              {/* rows */}
              <div className="divide-y divide-stone-100">
                {sampleWorkers.map((w) => (
                  <div
                    key={w.code}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-stone-100 text-[11px] font-medium text-stone-600">
                      {w.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[12.5px] font-medium text-stone-800">
                          {w.name}
                        </span>
                        <span className="font-mono text-[10px] text-stone-400">
                          {w.code}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-stone-500">
                        <span>{w.trade}</span>
                        <span className="text-stone-300">·</span>
                        <span className="truncate">{w.project}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-[10px] text-stone-500">
                        Emirates ID
                      </div>
                      <div
                        className={`font-mono text-[10.5px] ${w.status === "Expiring" ? "text-amber-700" : "text-stone-700"}`}
                      >
                        {w.emiratesIdLine}
                      </div>
                    </div>
                    <span
                      className={`ml-1 rounded-full px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wide ${
                        w.status === "Expiring"
                          ? "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200"
                          : "bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-200"
                      }`}
                    >
                      {w.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* footer strip */}
              <div className="flex items-center justify-between border-t border-stone-100 px-4 py-2.5">
                <span className="font-mono text-[10px] text-stone-400">
                  Showing 3 of 142
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-teal-800">
                  <CircleDot className="h-2.5 w-2.5" /> Live
                </span>
              </div>
            </div>

            {/* floating annotation — an editorial touch, not a badge */}
            <div className="mt-3 flex items-start gap-2 pl-1">
              <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
              <p className="font-mono text-[10.5px] leading-relaxed text-stone-500">
                Every record links to its client, project, site, and compliance
                documents — no duplicate entry.
              </p>
            </div>
          </div>
        </section>

        {/* ── Stats strip ───────────────────────────── */}
        <section className="border-y border-stone-200">
          <div className="grid grid-cols-2 divide-x divide-stone-200 md:grid-cols-4">
            {stats.map((s, i) => (
              <div
                key={i}
                className={`px-5 py-7 ${i === 0 ? "pl-0" : ""} ${i === stats.length - 1 ? "pr-0" : ""}`}
              >
                <div className="font-mono text-[26px] font-medium tracking-tight text-teal-900">
                  {s.value}
                </div>
                <div className="mt-1.5 text-[11.5px] leading-snug text-stone-500">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Operating principle ───────────────────── */}
        <section className="py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
            <div>
              <Rule label="01 / THE IDEA" />
              <h2 className="mt-2 max-w-[16ch] text-[30px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[36px]">
                One record. Every consequence.
              </h2>
            </div>
            <div className="space-y-5 text-[15px] leading-relaxed text-stone-600">
              <p>
                In a workforce business, the same worker appears on a timesheet,
                a payroll run, a client invoice, a contract, and an Emirates ID
                renewal notice. In spreadsheets they live in five different
                places. In Nizam they are one record.
              </p>
              <p>
                When a supervisor approves a timesheet, the payroll line
                updates. When payroll is paid, the advance balance moves. When
                an invoice is issued, the client&apos;s outstanding balance
                reflects it. When a document nears expiry, the operations lead
                sees it before the site does.
              </p>
              <p className="border-l-2 border-teal-800 pl-4 font-medium text-stone-800">
                Nizam is not a collection of tools. It is a single operational
                spine for a UAE workforce business.
              </p>
            </div>
          </div>
        </section>

        {/* ── Modules grid ──────────────────────────── */}
        <section id="modules" className="pb-20 lg:pb-28">
          <Rule label="02 / MODULES" />
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[22ch] text-[30px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[36px]">
              37 workspaces. Arranged the way operations think.
            </h2>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-teal-900 hover:text-teal-800"
            >
              Explore the full workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 divide-y divide-stone-200 border-y border-stone-200">
            {sections.map((group) => (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-4 py-6 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-8"
              >
                <div className="flex items-baseline gap-3 lg:flex-col lg:items-start">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-teal-800">
                    {group.id}
                  </span>
                  <span className="text-[15px] font-medium text-stone-900 lg:mt-1">
                    {group.label}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {group.items.map((item) => (
                    <Link
                      key={item}
                      href={moduleHref(item)}
                      className="group inline-flex items-center gap-1 text-[13.5px] text-stone-600 transition-colors hover:text-teal-900"
                    >
                      <span className="border-b border-transparent transition-colors group-hover:border-teal-900/30">
                        {item}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Artifact: payroll run ─────────────────── */}
        <section className="pb-20 lg:pb-28">
          <Rule label="03 / A REAL OBJECT" />
          <div className="mt-2 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
            <div>
              <h2 className="max-w-[20ch] text-[30px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[36px]">
                A payroll run is not a report. It is a decision.
              </h2>
              <p className="mt-5 max-w-[42ch] text-[15px] leading-relaxed text-stone-600">
                Every Nizam payroll run carries its attendance, overtime,
                advances, and deductions with it — from the first timesheet
                approval to the bank file. Nothing is re-keyed. Nothing is lost
                between months.
              </p>
              <Link
                href="/payroll"
                className="mt-7 inline-flex items-center gap-1.5 text-[13px] font-medium text-teal-900 hover:text-teal-800"
              >
                See the payroll workspace <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* payroll artifact */}
            <div className="rounded-xl border border-stone-200 bg-white">
              <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <WalletCards className="h-4 w-4 text-teal-800" />
                  <div>
                    <div className="text-[13px] font-medium text-stone-900">
                      Payroll run · {samplePayroll.month}
                    </div>
                    <div className="font-mono text-[10px] text-stone-400">
                      {samplePayroll.run}
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-teal-50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-teal-800 ring-1 ring-inset ring-teal-200">
                  {samplePayroll.status}
                </span>
              </div>

              <dl className="divide-y divide-stone-100">
                <div className="flex items-center justify-between px-5 py-3">
                  <dt className="text-[12.5px] text-stone-500">Salary lines</dt>
                  <dd className="font-mono text-[13px] text-stone-900">
                    {samplePayroll.lines}
                  </dd>
                </div>
                <div className="flex items-center justify-between px-5 py-3">
                  <dt className="text-[12.5px] text-stone-500">Gross pay</dt>
                  <dd className="font-mono text-[13px] text-stone-900">
                    {samplePayroll.gross}
                  </dd>
                </div>
                <div className="flex items-center justify-between px-5 py-3">
                  <dt className="text-[12.5px] text-stone-500">Deductions</dt>
                  <dd className="font-mono text-[13px] text-stone-900">
                    {samplePayroll.deductions}
                  </dd>
                </div>
                <div className="flex items-center justify-between bg-stone-50 px-5 py-4">
                  <dt className="text-[12.5px] font-medium text-stone-900">
                    Net pay
                  </dt>
                  <dd className="font-mono text-[15px] font-medium text-teal-900">
                    {samplePayroll.net}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center gap-2 border-t border-stone-100 px-5 py-3 text-[11px] text-stone-500">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
                Reconciles to 42 approved timesheets · advance recovery posted
              </div>
            </div>
          </div>
        </section>

        {/* ── Compliance strip ──────────────────────── */}
        <section id="compliance" className="pb-20 lg:pb-28">
          <Rule label="04 / BUILT FOR THE UAE" />
          <div className="mt-2 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: FileCheck2,
                title: "UAE VAT invoicing",
                body: "VAT, invoice numbering, and Arabic-ready document templates.",
              },
              {
                icon: Clock3,
                title: "Emirates ID & passport expiry",
                body: "30-day and 90-day renewal windows per worker, surfaced automatically.",
              },
              {
                icon: CalendarCheck2,
                title: "Attendance & overtime",
                body: "Daily site attendance with weekly and monthly reconciliation views.",
              },
              {
                icon: Receipt,
                title: "Multi-entity, AED native",
                body: "Run multiple companies with a shared or per-entity chart of accounts.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-md bg-teal-50 text-teal-800">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-4 text-[13.5px] font-medium text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-stone-500">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────── */}
        <section className="border-t border-stone-200 py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal-800">
                Start operating
              </div>
              <h2 className="mt-4 max-w-[20ch] text-[34px] font-medium leading-[1.05] tracking-[-0.02em] text-stone-900 lg:text-[48px]">
                Open the workspace. Bring your site.
              </h2>
              <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-stone-600">
                Nizam is running as a live prototype with a real UAE workforce
                dataset. Explore it directly — workers, timesheets, payroll,
                invoices, and finance — all connected.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href="/dashboard"
                className="group flex items-center justify-between rounded-md bg-teal-900 px-5 py-4 text-[14px] font-medium text-white transition-colors hover:bg-teal-800"
              >
                Enter the workspace
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/login"
                className="flex items-center justify-between rounded-md border border-stone-300 px-5 py-4 text-[14px] font-medium text-stone-800 transition-colors hover:bg-white"
              >
                Sign in to a company
                <ChevronRight className="h-4 w-4" />
              </Link>
              <p className="font-mono text-[10.5px] leading-relaxed text-stone-400">
                Demo data is saved in this browser. Clear site storage to reset.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ──────────────────────────────────── */}
      <footer className="border-t border-stone-200 bg-[#f5f3ee]">
        <div className="mx-auto max-w-[1240px] px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-10 py-14 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-md bg-teal-900 text-[13px] font-semibold text-white">
                  N
                </span>
                <span className="text-[14px] font-semibold text-stone-900">
                  Nizam
                </span>
              </Link>
              <p className="mt-3 max-w-[24ch] text-[11.5px] leading-relaxed text-stone-500">
                The operating system for UAE workforce and rental businesses.
              </p>
            </div>
            {[
              {
                title: "Product",
                links: [
                  { label: "Workspace", href: "/dashboard" },
                  { label: "Modules", href: "#modules" },
                  { label: "Compliance", href: "#compliance" },
                  { label: "Financial overview", href: "/financial-overview" },
                ],
              },
              {
                title: "Company",
                links: [
                  { label: "About", href: "/about" },
                  { label: "Contact", href: "/contact" },
                  { label: "Partners", href: "/partners" },
                  { label: "Sign in", href: "/login" },
                ],
              },
              {
                title: "Legal",
                links: [
                  { label: "Company settings", href: "/company-settings" },
                  { label: "Document settings", href: "/document-settings" },
                  { label: "Audit logs", href: "/audit-logs" },
                  { label: "Privacy", href: "/about" },
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  {col.title}
                </h4>
                <ul className="mt-3 space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[12.5px] text-stone-600 transition-colors hover:text-stone-900"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-col items-start justify-between gap-2 border-t border-stone-200 py-6 sm:flex-row sm:items-center">
            <span className="font-mono text-[10.5px] text-stone-400">
              © 2026 Nizam Integrated Services · Dubai, UAE
            </span>
            <span className="font-mono text-[10.5px] text-stone-400">
              AED · VAT · UAE PDPL
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
