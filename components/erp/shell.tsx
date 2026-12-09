"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeHelp,
  Bell,
  ChevronDown,
  ChevronRight,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ErpProvider, useErp } from "@/lib/store";
import { allNavItems, findNavItem, navGroups, quickActions } from "@/lib/navigation";
import { clearSession } from "@/lib/session";
import { getWorkerName } from "@/lib/ksa-data";

type SearchResult = { label: string; detail: string; href: string; group: string };

export function ErpTheme({ children }: { children: React.ReactNode }) {
  return (
    <ErpProvider>
      <Suspense fallback={<div className="erp-app" />}>
        <ErpChrome>{children}</ErpChrome>
      </Suspense>
    </ErpProvider>
  );
}

function ErpChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/dashboard";
  const router = useRouter();
  const store = useErp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(navGroups.map((group) => group.label));
  const [search, setSearch] = useState("");
  const [quickOpen, setQuickOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const current = findNavItem(pathname);
  const unread = store.items("notifications").filter((row) => !row.read).length;

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("nizam-ksa-sidebar-collapsed") === "true");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("nizam-ksa-sidebar-collapsed", String(collapsed));
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
    setSearch("");
    setQuickOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handler = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        setQuickOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const searchResults = useMemo<SearchResult[]>(() => {
    const term = search.trim().toLowerCase();
    if (!term) return [];
    const workers = store.items("workers");
    const clients = store.items("clients");
    const projects = store.items("projects");
    const sites = store.items("sites");
    const vendors = store.items("vendors");
    const invoices = store.items("invoices");
    const quotes = store.items("quotations");
    const rows: SearchResult[] = [
      ...workers.map((row) => ({
        label: getWorkerName(row),
        detail: `${row.code} · ${row.nationality}`,
        href: `/workers/${row.id}`,
        group: "Worker",
      })),
      ...clients.map((row) => ({ label: row.name, detail: `${row.code} · Client`, href: `/clients/${row.id}`, group: "Client" })),
      ...projects.map((row) => ({
        label: row.name,
        detail: `${row.code} · ${clients.find((c) => c.id === row.clientId)?.name ?? "Project"}`,
        href: `/projects/${row.id}`,
        group: "Project",
      })),
      ...sites.map((row) => ({ label: row.name, detail: `${row.code} · ${row.region}`, href: `/sites/${row.id}`, group: "Site" })),
      ...vendors.map((row) => ({ label: row.name, detail: `${row.code} · Vendor`, href: `/vendors/${row.id}`, group: "Vendor" })),
      ...invoices.map((row) => ({
        label: row.invoiceNo,
        detail: `${clients.find((c) => c.id === row.clientId)?.name ?? "Client"} · SAR ${Math.round(row.total).toLocaleString("en-SA")}`,
        href: `/invoices/${row.id}`,
        group: "Invoice",
      })),
      ...quotes.map((row) => ({ label: row.quoteNo, detail: `${clients.find((c) => c.id === row.clientId)?.name ?? "Client"} · Quotation`, href: `/quotations/${row.id}`, group: "Quotation" })),
    ];
    const navMatches: SearchResult[] = allNavItems
      .filter((item) => item.label.toLowerCase().includes(term))
      .map((item) => ({ label: item.label, detail: "Module", href: item.href, group: "Navigate" }));
    return [...navMatches, ...rows.filter((row) => `${row.label} ${row.detail}`.toLowerCase().includes(term))].slice(0, 9);
  }, [search, store]);

  const handleSearchKey = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter" && searchResults.length) {
        router.push(searchResults[0].href);
      }
    },
    [router, searchResults],
  );

  return (
    <div className="erp-app">
      <aside
        className={cn("erp-sidebar", collapsed && "is-collapsed", mobileOpen && "mobile-open")}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand">
          <span className="brand-mark">N</span>
          {!collapsed && (
            <span className="brand-copy">
              <strong>NIZAM</strong>
              <span>ERP · KSA</span>
            </span>
          )}
          <button
            type="button"
            className="sidebar-collapse hidden md:grid"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
          <button type="button" className="mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}>
            <X />
          </button>
        </div>

        <div className="sidebar-company">
          <span className="company-avatar">{store.company.logoInitials}</span>
          {!collapsed && (
            <div className="min-w-0">
              <strong className="block truncate">{store.company.shortName}</strong>
              <span className="block truncate">{store.company.region}, KSA</span>
            </div>
          )}
          {!collapsed && <span className="company-dot" />}
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group) => {
            const isOpen = expandedGroups.includes(group.label);
            return (
              <div className="nav-group" key={group.label}>
                <button
                  type="button"
                  className="nav-group-title"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setExpandedGroups((current) =>
                      current.includes(group.label)
                        ? current.filter((label) => label !== group.label)
                        : [...current, group.label],
                    )
                  }
                >
                  {group.label}
                  {!collapsed && (isOpen ? <ChevronDown /> : <ChevronRight />)}
                </button>
                <div className={cn("nav-items", !isOpen && "hidden")}>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = current?.href === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={cn("nav-item", active && "active")}
                        aria-current={active ? "page" : undefined}
                      >
                        <Icon />
                        <span>{item.label}</span>
                        {item.href === "/notifications" && unread > 0 && <i className="nav-unread" />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="profile-trigger" onClick={() => setProfileOpen((value) => !value)}>
            <span className="profile-avatar">NA</span>
            {!collapsed && (
              <span className="min-w-0 flex-1 text-left">
                <strong className="block truncate">Nadia Al Mansoori</strong>
                <small>Operations Director</small>
              </span>
            )}
            {!collapsed && <ChevronDown />}
          </button>
          {profileOpen && (
            <div className="profile-popover">
              <strong>Nadia Al Mansoori</strong>
              <span>nadia.almansoori@nizam.example.ae</span>
              <Link href="/users-roles">
                <button>Users & roles</button>
              </Link>
              <Link href="/company-settings">
                <button>Company settings</button>
              </Link>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  store.resetDemoData();
                }}
              >
                Reset demo data
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  clearSession();
                  router.push("/login");
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </aside>

      {mobileOpen && <button type="button" className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}

      <div className={cn("erp-main", collapsed && "sidebar-small")}>
        <header className="erp-topbar">
          <div className="topbar-left">
            <button type="button" className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
              <Menu />
            </button>
            <div className="breadcrumb">
              <Link href="/dashboard" className="hover:text-teal-700">Workspace</Link>
              <ChevronRight />
              <strong>{current?.label ?? "Dashboard"}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="global-search">
              <Search className="search-prefix" />
              <input
                ref={searchRef}
                aria-label="Search workers, clients, invoices and more"
                placeholder="Search anything…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={handleSearchKey}
                className="top-search-input"
              />
              <kbd>⌘K</kbd>
              {search.trim() ? (
                <div className="search-results" role="listbox" aria-label="Search results">
                  {searchResults.length ? (
                    searchResults.map((result) => (
                      <Link key={`${result.href}-${result.label}`} href={result.href} role="option" aria-selected="false">
                        <span className="search-result-icon">
                          <Search />
                        </span>
                        <span className="min-w-0 flex-1 text-left">
                          <strong className="block truncate">{result.label}</strong>
                          <small className="block truncate">{result.detail}</small>
                        </span>
                        <span className="search-category">{result.group}</span>
                      </Link>
                    ))
                  ) : (
                    <div className="search-empty">No records match &quot;{search}&quot;</div>
                  )}
                </div>
              ) : null}
            </div>
            <label className="sr-only" htmlFor="company-select">Current company</label>
            <select
              id="company-select"
              className="company-select"
              value={store.companyId}
              onChange={(event) => store.setCompanyId(event.target.value)}
            >
              {store.data.companies.map((company) => (
                <option key={company.id} value={company.id}>{company.shortName}</option>
              ))}
            </select>
            <div className="quick-wrap">
              <Button variant="outline" size="sm" className="quick-button" onClick={() => setQuickOpen((value) => !value)}>
                <span className="quick-plus"><Plus className="size-3" /></span>
                <span className="quick-label">Quick create</span>
                <ChevronDown data-icon="inline-end" />
              </Button>
              {quickOpen ? (
                <div className="quick-menu">
                  <div className="quick-menu-heading">Create something new</div>
                  <div className="quick-menu-grid">
                    {quickActions.map((action) => (
                      <button key={action.href} type="button" onClick={() => router.push(action.href)}>
                        <span className="quick-menu-icon"><Plus /></span>
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            <Link
              href="/notifications"
              className="top-icon-button notification-button"
              aria-label={`${unread} unread notifications`}
              title="Notifications"
            >
              <Bell />
              {unread > 0 ? <i>{unread}</i> : null}
            </Link>
            <button type="button" className="top-icon-button" aria-label="Reset demo data" title="Reset demo data" onClick={() => store.resetDemoData()}>
              <RotateCcw />
            </button>
            <button type="button" className="top-icon-button" aria-label="Help and support" title="Help" onClick={() => setHelpOpen(true)}>
              <BadgeHelp />
            </button>
            <button type="button" className="top-avatar" aria-label="Open user profile" onClick={() => setProfileOpen((value) => !value)}>
              NA
            </button>
          </div>
        </header>

        {profileOpen ? (
          <div className="top-profile-popover">
            <strong>Nadia Al Mansoori</strong>
            <span>nadia.almansoori@nizam.example.ae</span>
            <Link href="/users-roles"><button>User & role settings</button></Link>
            <Link href="/company-settings"><button>Company preferences</button></Link>
            <Link href="/audit-logs"><button>Audit logs</button></Link>
            <button
              onClick={() => {
                setProfileOpen(false);
                clearSession();
                router.push("/login");
              }}
            >
              Sign out
            </button>
          </div>
        ) : null}

        <main className="erp-content">{children}</main>

        <footer className="erp-footer">
          <span>© 2026 {store.company.tradeName} · Frontend prototype with fictional data</span>
          <span>KSA · SAR · VAT 15% <i>·</i> Asia/Riyadh · No government or bank integrations</span>
        </footer>
      </div>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Workspace help</DialogTitle>
            <DialogDescription>Quick guidance for the Nizam Saudi workforce and contracting ERP prototype.</DialogDescription>
          </DialogHeader>
          <div className="help-content">
            <div>
              <strong>Navigate modules</strong>
              <span>Every sidebar item opens its own page with a dedicated URL. Use the browser back and forward buttons freely.</span>
            </div>
            <div>
              <strong>Find records</strong>
              <span>Search workers, clients, projects, sites, vendors, quotations and invoices from the top bar. Press ⌘K or Ctrl+K.</span>
            </div>
            <div>
              <strong>Prototype data</strong>
              <span>Changes are saved in this browser. All names, TRNs, IBANs and documents are fictional. Use “Reset demo data” to restore the seed dataset.</span>
            </div>
            <div>
              <strong>No real integrations</strong>
              <span>WPS, VAT filing, e-invoicing and bank feeds are presented as UI workflows only — nothing is transmitted anywhere.</span>
            </div>
          </div>
          <Button className="w-full" onClick={() => setHelpOpen(false)}>Got it</Button>
        </DialogContent>
      </Dialog>

      {store.toast ? (
        <div className={cn("erp-toast", store.toast.tone === "error" && "border-rose-200", store.toast.tone === "info" && "border-sky-200")} role="status" aria-live="polite">
          <span className="toast-check">{store.toast.tone === "error" ? "!" : "✓"}</span>
          {store.toast.message}
          <button aria-label="Dismiss notification" onClick={store.dismissToast}>
            <X />
          </button>
        </div>
      ) : null}
    </div>
  );
}
