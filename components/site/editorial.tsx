"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";

export function Rule({ label }: { label: string }) {
    return (
        <div className="flex items-center gap-4 py-6">
            <span className="font-mono text-[11px] tracking-[0.14em] text-teal-800/70">{label}</span>
            <span className="h-px flex-1 bg-stone-200" />
        </div>
    );
}

export function PageMasthead({
    eyebrow,
    title,
    lede,
}: {
    eyebrow: string;
    title: string;
    lede: string;
}) {
    return (
        <div className="border-b border-stone-200 pb-12 pt-14 lg:pt-20">
            <div className="mb-6 flex items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal-800">{eyebrow}</span>
                <span className="h-px w-8 bg-teal-800/40" />
                <Link href="/" className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.18em] text-stone-400 hover:text-stone-700">
                    <ArrowLeft className="h-3 w-3" /> Nizam
                </Link>
            </div>
            <h1 className="max-w-[22ch] text-[40px] font-medium leading-[1.02] tracking-[-0.03em] text-stone-900 sm:text-[52px] lg:text-[60px]">
                {title}
            </h1>
            <p className="mt-6 max-w-[52ch] text-[15px] leading-relaxed text-stone-600">{lede}</p>
        </div>
    );
}

export function SiteNav({ active }: { active?: string }) {
    const items = [
        { href: "/product", label: "Product" },
        { href: "/modules", label: "Modules" },
        { href: "/compliance", label: "Compliance" },
        { href: "/pricing", label: "Pricing" },
    ];
    return (
        <nav className="hidden items-center gap-8 md:flex">
            {items.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={`text-[13px] transition-colors ${active === item.href ? "text-stone-900" : "text-stone-600 hover:text-stone-900"
                        }`}
                >
                    {item.label}
                </Link>
            ))}
        </nav>
    );
}

export function SiteFooterLinks({
    title,
    links,
}: {
    title: string;
    links: { label: string; href: string }[];
}) {
    return (
        <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">{title}</h4>
            <ul className="mt-3 space-y-2">
                {links.map((link) => (
                    <li key={link.href}>
                        <Link href={link.href} className="text-[12.5px] text-stone-600 transition-colors hover:text-stone-900">
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}