"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 antialiased selection:bg-teal-800 selection:text-white">
      <div className="mx-auto flex min-h-screen max-w-[1140px] flex-col px-6 lg:px-10">
        <header className="flex h-16 items-center justify-between border-b border-stone-200/70">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-teal-900 text-[15px] font-semibold text-white">
              N
            </span>
            <span className="hidden flex-col leading-none sm:flex">
              <strong className="text-[15px] font-semibold tracking-tight">
                Nizam
              </strong>
              <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-stone-500">
                Workforce ERP · UAE
              </span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-[12.5px] text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to site
          </Link>
        </header>

        <main className="grid flex-1 grid-cols-1 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] ">
          {/* Left editorial rail */}
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <div className="mb-6 flex items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal-800">
                  {eyebrow}
                </span>
                <span className="h-px w-8 bg-teal-800/40" />
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone-400">
                  Dubai · 2026
                </span>
              </div>
              <h1 className="max-w-[16ch] text-[42px] font-medium leading-[1.02] tracking-[-0.03em] text-stone-900">
                {title}
              </h1>
              <p className="mt-5 max-w-[42ch] text-[14px] leading-relaxed text-stone-600">
                {subtitle}
              </p>

              <ul className="mt-10 space-y-3 border-t border-stone-200 pt-6 text-[12px] text-stone-500">
                {[
                  "34 modular workspaces, one system of record",
                  "UAE VAT invoicing · AED native",
                  "Emirates ID & passport expiry tracking",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-teal-800" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right form panel */}
          <section className="w-full max-w-[440px] justify-self-center lg:justify-self-end">
            <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-32px_rgba(15,118,110,0.22)] sm:p-8">
              {children}
            </div>
            {footer && (
              <div className="mt-5 text-center text-[12.5px] text-stone-500">
                {footer}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
