"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  MapPin,
  ShieldCheck,
  UsersRound,
  FileCheck2,
  Clock3,
} from "lucide-react";

/* ─── Primitives (inline so the page is self-contained) ─── */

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

function SiteNav() {
  const items = [
    { href: "/", label: "Product" },
    { href: "/#modules", label: "Modules" },
    { href: "/#compliance", label: "Compliance" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <nav className="hidden items-center gap-8 md:flex">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="text-[13px] text-stone-600 transition-colors hover:text-stone-900"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/* ─── Data ─────────────────────────────────────────────── */

const milestones = [
  {
    year: "2018",
    tag: "Origin",
    event:
      "Founded in Riyadh as a manpower supply operator for two Gulf construction contractors.",
  },
  {
    year: "2019",
    tag: "Scale",
    event:
      "First 200-worker deployment on a Olaya district tower project. Iqama tracking built in-house.",
  },
  {
    year: "2021",
    tag: "System",
    event:
      "Payroll and timesheet workflow moved off spreadsheets. Nizam v1.0 shipped internally.",
  },
  {
    year: "2023",
    tag: "Compliance",
    event:
      "Saudi VAT e-invoicing workflow. 15% VAT invoices generated directly from delivery notes.",
  },
  {
    year: "2025",
    tag: "Product",
    event:
      "Nizam opened to six Saudi workforce and rental businesses as a shared operating system.",
  },
  {
    year: "2026",
    tag: "Today",
    event:
      "37 modules, three companies, and 1,900 active workers running on the same workspace.",
  },
];

const principles = [
  {
    n: "01",
    title: "Operations is the source of truth.",
    body: "Every number in Nizam traces back to a site event — a check-in, a delivery, an approval. Finance reads what operations did, not the other way around.",
  },
  {
    n: "02",
    title: "Compliance is a workflow, not a report.",
    body: "Iqama, visa and passport renewals are surfaced 90 days out, routed to the site lead, and closed when the new document is uploaded — not filed in a quarterly PDF.",
  },
  {
    n: "03",
    title: "One record, every consequence.",
    body: "A worker is the same object on a timesheet, a payroll line, an invoice, and a contract. No re-keying. No reconciliation spreadsheets.",
  },
  {
    n: "04",
    title: "Built for the Saudi floor.",
    body: "Arabic-ready documents, Saudi VAT e-invoicing, SAR-native, Saudi data-protection aligned. The defaults are the local defaults, not translated imports.",
  },
];

const identity = [
  { icon: MapPin, label: "Headquarters", value: "Olaya, Riyadh" },
  { icon: Building2, label: "Operating companies", value: "4 Saudi entities" },
  { icon: ShieldCheck, label: "Compliance", value: "Saudi VAT · WPS-ready payroll · PDPL" },
];

const values = [
  {
    icon: UsersRound,
    title: "Site-first, not head-office-first.",
    body: "The people closest to the workforce have the final say on how a workflow should behave.",
  },
  {
    icon: FileCheck2,
    title: "Ship the version that works on Sunday.",
    body: "We release weekly, in Arabic and English, with real Saudi payroll data in test.",
  },
  {
    icon: Clock3,
    title: "Gulf calendar, fixed hours.",
    body: "Monday to Friday, 8:00 to 18:00 Riyadh time. Weekends are off, not on-call.",
  },
];

/* ─── Page ─────────────────────────────────────────────── */

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 antialiased">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-stone-200 bg-[#faf9f6]/90 backdrop-blur">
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
                Workforce ERP · KSA
              </span>
            </span>
          </Link>
          <SiteNav />
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden rounded-md px-3 py-2 text-[13px] text-stone-700 hover:bg-stone-100 sm:block"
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

      <main className="mx-auto max-w-[1240px] px-6 lg:px-10">
        {/* Masthead */}
        <section className="border-b border-stone-200 pb-12 pt-14 lg:pt-20">
          <div className="mb-6 flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal-800">
              About · Nizam
            </span>
            <span className="h-px w-8 bg-teal-800/40" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone-400">
              Est. 2018 · Riyadh
            </span>
          </div>
          <h1 className="max-w-[22ch] text-[40px] font-medium leading-[1.02] tracking-[-0.03em] text-stone-900 sm:text-[52px] lg:text-[60px]">
            An operating system built from the site up.
          </h1>
          <p className="mt-6 max-w-[52ch] text-[15px] leading-relaxed text-stone-600">
            Nizam began as an internal tool for a Saudi manpower operator who
            was tired of running 1,900 workers across five spreadsheets. It is
            now a shared system for workforce and rental businesses that need
            the same operational spine.
          </p>
        </section>

        {/* Identity strip */}
        <section className="grid grid-cols-1 gap-px border-b border-stone-200 bg-stone-200 sm:grid-cols-3">
          {identity.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="bg-[#faf9f6] px-5 py-6">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  <Icon className="h-3 w-3" /> {item.label}
                </span>
                <div className="mt-2 text-[15px] font-medium text-stone-900">
                  {item.value}
                </div>
              </div>
            );
          })}
        </section>

        {/* 01 / Timeline */}
        <section className="py-20 lg:py-28">
          <Rule label="01 / TIMELINE" />
          <h2 className="max-w-[22ch] text-[28px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[34px]">
            Eight years of operational history.
          </h2>

          <div className="mt-10 divide-y divide-stone-200 border-y border-stone-200">
            {milestones.map((m) => (
              <div
                key={m.year}
                className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-[100px_90px_minmax(0,1fr)] sm:items-baseline sm:gap-6"
              >
                <span className="font-mono text-[13px] tracking-tight text-teal-900">
                  {m.year}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400">
                  {m.tag}
                </span>
                <p className="text-[14px] leading-relaxed text-stone-600">
                  {m.event}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 02 / Principles */}
        <section className="pb-20 lg:pb-28">
          <Rule label="02 / PRINCIPLES" />
          <h2 className="max-w-[22ch] text-[28px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[34px]">
            Four rules that shape every feature.
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200 sm:grid-cols-2">
            {principles.map((p) => (
              <div key={p.n} className="bg-white p-7">
                <span className="font-mono text-[11px] tracking-[0.14em] text-teal-800">
                  {p.n}
                </span>
                <h3 className="mt-3 text-[15px] font-medium text-stone-900">
                  {p.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-stone-500">
                  {p.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 03 / How we work */}
        <section className="pb-20 lg:pb-28">
          <Rule label="03 / HOW WE WORK" />
          <h2 className="max-w-[22ch] text-[28px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[34px]">
            Three things that are actually true here.
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200 sm:grid-cols-3">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="bg-white p-7">
                  <span className="grid h-9 w-9 place-items-center rounded-md bg-teal-50 text-teal-800">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-4 text-[14px] font-medium text-stone-900">
                    {v.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-stone-500">
                    {v.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-stone-200 py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-[22ch] text-[26px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[30px]">
              Want to see it running on real data?
            </h2>
            <div className="flex gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-md bg-teal-900 px-5 py-3 text-[13px] font-medium text-white hover:bg-teal-800"
              >
                Open the workspace <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md border border-stone-300 px-5 py-3 text-[13px] font-medium text-stone-800 hover:bg-white"
              >
                Talk to us
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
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
                The operating system for Saudi workforce and rental businesses.
              </p>
            </div>
            {[
              {
                title: "Product",
                links: [
                  { label: "Workspace", href: "/dashboard" },
                  { label: "Modules", href: "/#modules" },
                  { label: "Compliance", href: "/#compliance" },
                  { label: "Financial overview", href: "/financial-overview" },
                ],
              },
              {
                title: "Company",
                links: [
                  { label: "About", href: "/about" },
                  { label: "Contact", href: "/contact" },
                  { label: "Notifications", href: "/notifications" },
                  { label: "Partners", href: "/partners" },
                ],
              },
              {
                title: "Legal",
                links: [
                  { label: "Company settings", href: "/company-settings" },
                  { label: "Document settings", href: "/document-settings" },
                  { label: "Audit logs", href: "/audit-logs" },
                  { label: "VAT", href: "/#compliance" },
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  {col.title}
                </h4>
                <ul className="mt-3 space-y-2">
                  {col.links.map((link) => (
                    <li key={link.href}>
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
              © 2026 Nizam Integrated Services · Riyadh, KSA
            </span>
            <span className="font-mono text-[10.5px] text-stone-400">
              SAR · ZATCA · PDPL
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
