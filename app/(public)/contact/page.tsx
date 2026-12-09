"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Clock3,
} from "lucide-react";
import { Rule, PageMasthead } from "@/components/site/editorial";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    topic: "Demo",
    message: "",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setForm({
        name: "",
        company: "",
        email: "",
        phone: "",
        topic: "Demo",
        message: "",
      });
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900">
      <main className="mx-auto max-w-[1240px] px-6 lg:px-10">
        <PageMasthead
          eyebrow="Contact · Nizam"
          title="Talk to the people who built it."
          lede="Sales, onboarding, and support are the same team. Most inquiries reach a founder within one working day, Riyadh time."
        />

        <section className="grid grid-cols-1 gap-12 py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20 lg:py-24">
          {/* Form */}
          <div>
            <Rule label="01 / SEND A MESSAGE" />
            {status === "sent" ? (
              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-8 text-center">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-teal-900 text-white">
                  <Check className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[17px] font-medium text-stone-900">
                  Message received.
                </h3>
                <p className="mt-2 text-[13px] text-stone-600">
                  We&apos;ll reply to {form.email || "your email"} within one
                  working day, Riyadh time.
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-teal-800 hover:text-teal-700"
                >
                  Send another →
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-stone-500">
                      Full name *
                    </span>
                    <input
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className="h-11 w-full rounded-md border border-stone-300 bg-white px-3 text-[13.5px] outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800/20"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-stone-500">
                      Company
                    </span>
                    <input
                      value={form.company}
                      onChange={(e) =>
                        setForm({ ...form, company: e.target.value })
                      }
                      className="h-11 w-full rounded-md border border-stone-300 bg-white px-3 text-[13.5px] outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800/20"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-stone-500">
                      Work email *
                    </span>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="h-11 w-full rounded-md border border-stone-300 bg-white px-3 text-[13.5px] outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800/20"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-stone-500">
                      Phone
                    </span>
                    <input
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="h-11 w-full rounded-md border border-stone-300 bg-white px-3 text-[13.5px] outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800/20"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-stone-500">
                    What brings you here
                  </span>
                  <select
                    value={form.topic}
                    onChange={(e) =>
                      setForm({ ...form, topic: e.target.value })
                    }
                    className="h-11 w-full rounded-md border border-stone-300 bg-white px-3 text-[13.5px] outline-none focus:border-teal-800"
                  >
                    <option>Demo</option>
                    <option>Onboarding</option>
                    <option>Pricing</option>
                    <option>ZATCA / compliance</option>
                    <option>Support</option>
                    <option>Partnership</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-stone-500">
                    Message *
                  </span>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-[13.5px] outline-none focus:border-teal-800 focus:ring-1 focus:ring-teal-800/20"
                  />
                </label>
                {status === "error" && (
                  <p className="text-[12px] text-rose-700">
                    Something went wrong. Email us directly at hello@nizam.sa.
                  </p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <p className="font-mono text-[10.5px] text-stone-400">
                    Riyadh time · replies within 1 working day
                  </p>
                  <button
                    disabled={status === "sending"}
                    type="submit"
                    className="group inline-flex items-center gap-2 rounded-md bg-teal-900 px-5 py-3 text-[13px] font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending…" : "Send message"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Direct lines */}
          <div>
            <Rule label="02 / DIRECT LINES" />
            <div className="space-y-px overflow-hidden rounded-xl border border-stone-200 bg-stone-200">
              {[
                {
                  icon: Mail,
                  label: "Email",
                  value: "hello@nizam.sa",
                  href: "mailto:hello@nizam.sa",
                },
                {
                  icon: Phone,
                  label: "Sales & onboarding",
                  value: "+966 00 000 000",
                  href: "tel:+966000000000",
                },
                {
                  icon: MessageCircle,
                  label: "WhatsApp business",
                  value: "+966 00 000 0000",
                  href: "https://wa.me/966000000000",
                },
                {
                  icon: MapPin,
                  label: "Head office",
                  value: "King Fahd Road, Olaya · Riyadh 12213",
                  href: "https://maps.google.com/?q=King+Fahd+Road+Olaya+Riyadh",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className="group flex items-center gap-4 bg-white px-5 py-4 transition-colors hover:bg-stone-50"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-stone-100 text-teal-800">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-[14px] font-medium text-stone-900">
                        {item.value}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-stone-300 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-800" />
                  </a>
                );
              })}
            </div>

            <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400">
                <Clock3 className="h-3 w-3" /> Office hours
              </div>
              <div className="mt-3 divide-y divide-stone-100">
                <div className="flex justify-between py-2 text-[13px]">
                  <span className="text-stone-600">Sunday – Thursday</span>
                  <span className="font-mono text-stone-900">
                    08:00 – 18:00
                  </span>
                </div>
                <div className="flex justify-between py-2 text-[13px]">
                  <span className="text-stone-600">Saturday</span>
                  <span className="font-mono text-stone-900">
                    09:00 – 13:00
                  </span>
                </div>
                <div className="flex justify-between py-2 text-[13px]">
                  <span className="text-stone-600">Friday</span>
                  <span className="font-mono text-stone-400">Closed</span>
                </div>
              </div>
              <p className="mt-3 font-mono text-[10.5px] text-stone-400">
                All times Arabia Standard Time (UTC+3)
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
