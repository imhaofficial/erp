"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Handshake,
  UsersRound,
  Check,
  FileCheck2,
} from "lucide-react";
import { Rule, PageMasthead } from "@/components/site/editorial";

const partnerTypes = [
  {
    id: "implementer",
    tag: "01",
    icon: Handshake,
    name: "Implementation partner",
    summary:
      "Consultancies and HR firms that onboard Saudi workforce operators onto Nizam.",
    fit: "You already run payroll, GOSI, or HR onboarding for 5+ companies in KSA.",
    economics:
      "20% of first-year subscription · co-branded onboarding deck · named contact on our site.",
    responsibilities: [
      "Lead onboarding workshops",
      "Configure document templates and number series",
      "First-line support for 90 days",
    ],
    cta: "Apply as implementer",
  },
  {
    id: "reseller",
    tag: "02",
    icon: Building2,
    name: "Regional reseller",
    summary:
      "Recruitment and manpower agencies with client bases in the Eastern or Western Province.",
    fit: "You have 30+ active contractor clients and want to bundle software into your supply contract.",
    economics:
      "25% recurring margin · white-label portal · monthly joint pipeline review.",
    responsibilities: [
      "Own first contact and commercial terms",
      "Bundle Nizam into manpower proposals",
      "Coordinate with our onboarding team",
    ],
    cta: "Apply as reseller",
  },
  {
    id: "integration",
    tag: "03",
    icon: FileCheck2,
    name: "Integration partner",
    summary:
      "Accounting, banking, and e-signature vendors building connectors to Nizam.",
    fit: "You have a public API and at least one shared Saudi customer with Nizam.",
    economics:
      "Sandbox access · joint launch post · listed in the integrations directory.",
    responsibilities: [
      "Build and maintain the connector",
      "Document auth and error handling",
      "Provide 48-hour escalation for incidents",
    ],
    cta: "Propose an integration",
  },
];

const currentPartners = [
  { name: "Riyadh HR Collective", type: "Implementation", since: "2024" },
  { name: "Eastern Workforce Solutions", type: "Reseller", since: "2025" },
  { name: "Tamara Payroll Gateway", type: "Integration", since: "2025" },
  { name: "Saudi E-Signature Co.", type: "Integration", since: "2026" },
];

export default function PartnersPage() {
  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900">
      <main className="mx-auto max-w-[1240px] px-6 lg:px-10">
        <PageMasthead
          eyebrow="Partners · Nizam"
          title="The people who make Nizam work in the field."
          lede="Nizam is sold and implemented by people who know Saudi workforce operations first-hand. We partner with three kinds of firms — implementers, resellers, and integrators — and we keep the terms on this page."
        />

        {/* Partner types */}
        <section className="py-16 lg:py-24">
          <Rule label="01 / PARTNER TYPES" />
          <div className="mt-2 divide-y divide-stone-200 border-y border-stone-200">
            {partnerTypes.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.id}
                  className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-10"
                >
                  {/* tag + icon */}
                  <div className="flex items-start gap-3 lg:flex-col lg:gap-3">
                    <span className="font-mono text-[11px] tracking-[0.14em] text-teal-800">
                      {p.tag}
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-md bg-white ring-1 ring-stone-200 text-teal-800">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>

                  {/* name + summary + fit */}
                  <div>
                    <h3 className="text-[22px] font-medium leading-tight tracking-[-0.015em] text-stone-900">
                      {p.name}
                    </h3>
                    <p className="mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-stone-600">
                      {p.summary}
                    </p>
                    <div className="mt-4 border-l-2 border-teal-800/40 pl-3">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400">
                        Fit
                      </div>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-stone-600">
                        {p.fit}
                      </p>
                    </div>
                  </div>

                  {/* economics + responsibilities + CTA */}
                  <div>
                    <div className="rounded-lg border border-stone-200 bg-white p-4">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400">
                        Commercial terms
                      </div>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-stone-700">
                        {p.economics}
                      </p>
                    </div>
                    <ul className="mt-4 space-y-1.5">
                      {p.responsibilities.map((r) => (
                        <li
                          key={r}
                          className="flex items-start gap-2 text-[12.5px] text-stone-600"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />{" "}
                          {r}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/contact?topic=Partnership"
                      className="group mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-teal-900 hover:text-teal-800"
                    >
                      {p.cta}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Current partners */}
        <section className="pb-16 lg:pb-24">
          <Rule label="02 / CURRENT PARTNERS" />
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[22ch] text-[24px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[28px]">
              {currentPartners.length} firms currently on the network.
            </h2>
            <Link
              href="/contact?topic=Partnership"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-teal-900 hover:text-teal-800"
            >
              Become a partner <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200 sm:grid-cols-2">
            {currentPartners.map((p) => (
              <div
                key={p.name}
                className="flex items-center justify-between gap-4 bg-white px-5 py-4"
              >
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-medium text-stone-900">
                    {p.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-stone-400">
                    {p.type} · since {p.since}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-stone-300" />
              </div>
            ))}
          </div>
        </section>

        {/* Partner expectations */}
        <section className="pb-20 lg:pb-28">
          <Rule label="03 / EXPECTATIONS" />
          <div className="mt-2 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
            <h2 className="max-w-[22ch] text-[26px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[30px]">
              What we ask. What we give.
            </h2>
            <div className="space-y-6">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-teal-800">
                  What we ask
                </div>
                <ul className="mt-3 space-y-2">
                  {[
                    "At least one certified Nizam administrator on your team within 60 days.",
                    "A named escalation contact with a 48-hour response SLA.",
                    "Quarterly joint review of pipeline, onboarding quality, and customer health.",
                    "No white-labeling of Nizam branding outside the reseller tier.",
                  ].map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2 text-[13px] text-stone-600"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />{" "}
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-teal-800">
                  What we give
                </div>
                <ul className="mt-3 space-y-2">
                  {[
                    "Access to the Nizam partner portal, sandbox tenant, and pricing calculator.",
                    "Co-marketing on the Nizam site and in quarterly Saudi workforce briefings.",
                    "Direct line to the product team for roadmap input on customer-critical workflows.",
                    "Commercial terms in writing before the first joint customer call.",
                  ].map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2 text-[13px] text-stone-600"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />{" "}
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-stone-200 py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-[22ch] text-[26px] font-medium leading-[1.1] tracking-[-0.02em] text-stone-900 lg:text-[30px]">
              Apply to the partner network.
            </h2>
            <div className="flex gap-3">
              <Link
                href="/contact?topic=Partnership"
                className="inline-flex items-center gap-2 rounded-md bg-teal-900 px-5 py-3 text-[13px] font-medium text-white hover:bg-teal-800"
              >
                Open the partner inquiry <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-md border border-stone-300 px-5 py-3 text-[13px] font-medium text-stone-800 hover:bg-white"
              >
                General contact
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
