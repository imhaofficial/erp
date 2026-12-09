"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  Activity,
  BadgeHelp,
  Banknote,
  Bell,
  BookOpenText,
  BriefcaseBusiness,
  Building2,
  CalendarCheck2,
  CalendarDays,
  ChartColumnIncreasing,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  ClipboardList,
  Coins,
  ContactRound,
  FileArchive,
  FileCheck2,
  FileClock,
  FileText,
  HandCoins,
  HardHat,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Search,
  Settings2,
  ShieldCheck,
  Truck,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ErpDashboard } from "@/components/erp-dashboard";
import { ErpWorkspace } from "@/components/erp-workspace";
import { useErpStore } from "@/lib/erp-store";
import { getWorkerName } from "@/lib/erp-data";

type NavEntry = { id: string; label: string; icon: LucideIcon };
type NavGroup = { label: string; items: NavEntry[] };
const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Workforce",
    items: [
      { id: "workers", label: "Workers", icon: UsersRound },
      { id: "worker-documents", label: "Worker Documents", icon: FileArchive },
      { id: "designations", label: "Designations", icon: ContactRound },
      { id: "assignments", label: "Assignments", icon: BriefcaseBusiness },
      { id: "attendance", label: "Attendance", icon: CalendarCheck2 },
      { id: "timesheets", label: "Timesheets", icon: ClipboardCheck },
      { id: "payroll", label: "Payroll", icon: WalletCards },
      { id: "advances", label: "Advances", icon: HandCoins },
      {
        id: "allowances-deductions",
        label: "Allowances & Deductions",
        icon: Coins,
      },
    ],
  },
  {
    label: "Business",
    items: [
      { id: "clients", label: "Clients", icon: Building2 },
      { id: "projects", label: "Projects", icon: ClipboardList },
      { id: "sites", label: "Sites", icon: HardHat },
      { id: "contracts", label: "Contracts", icon: FileCheck2 },
      { id: "vendors", label: "Vendors", icon: Truck },
    ],
  },
  {
    label: "Sales & operations",
    items: [
      { id: "quotations", label: "Quotations", icon: FileText },
      {
        id: "purchase-orders",
        label: "Client Purchase Orders",
        icon: FileCheck2,
      },
      { id: "delivery-notes", label: "Delivery Notes", icon: FileClock },
      { id: "invoices", label: "Invoices", icon: Receipt },
      { id: "receipts", label: "Receipts", icon: Banknote },
      { id: "credit-notes", label: "Credit Notes", icon: FileArchive },
    ],
  },
  {
    label: "Finance",
    items: [
      { id: "expenses", label: "Expenses", icon: CircleDollarSign },
      { id: "vendor-bills", label: "Vendor Bills", icon: FileText },
      { id: "vendor-payments", label: "Vendor Payments", icon: WalletCards },
      {
        id: "financial-overview",
        label: "Financial Overview",
        icon: ChartColumnIncreasing,
      },
      {
        id: "profitability-reports",
        label: "Profitability Reports",
        icon: Activity,
      },
    ],
  },
  {
    label: "Reports",
    items: [
      { id: "workforce-reports", label: "Workforce Reports", icon: UsersRound },
      {
        id: "attendance-reports",
        label: "Attendance Reports",
        icon: CalendarDays,
      },
      { id: "payroll-reports", label: "Payroll Reports", icon: Coins },
      { id: "client-reports", label: "Client Reports", icon: Building2 },
      {
        id: "revenue-reports",
        label: "Revenue Reports",
        icon: ChartColumnIncreasing,
      },
      {
        id: "outstanding-reports",
        label: "Outstanding Reports",
        icon: FileClock,
      },
      {
        id: "document-expiry-reports",
        label: "Document Expiry Reports",
        icon: FileArchive,
      },
    ],
  },
  {
    label: "Administration",
    items: [
      { id: "users-roles", label: "Users & Roles", icon: ShieldCheck },
      { id: "notifications", label: "Notifications", icon: Bell },
      { id: "audit-logs", label: "Audit Logs", icon: Activity },
      { id: "company-settings", label: "Company Settings", icon: Settings2 },
      { id: "document-settings", label: "Document Settings", icon: FileCheck2 },
    ],
  },
];
const quickActions = [
  { label: "Add worker", section: "workers" },
  { label: "Add client", section: "clients" },
  { label: "Create assignment", section: "assignments" },
  { label: "Add attendance", section: "attendance" },
  { label: "Create timesheets", section: "timesheets" },
  { label: "Generate payroll", section: "payroll" },
  { label: "Create quotation", section: "quotations" },
  { label: "Create invoice", section: "invoices" },
  { label: "Record payment", section: "receipts" },
  { label: "Add expense", section: "expenses" },
];

type SearchResult = { label: string; detail: string; section: string };

export function ErpShell() {
  const store = useErpStore();
  const [section, setSection] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(
    navGroups.map((x) => x.label),
  );
  const [search, setSearch] = useState("");
  const [quickOpen, setQuickOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [createRequest, setCreateRequest] = useState<{
    section: string;
    token: number;
  } | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentCompany =
    store.data.companies.find((x) => x.id === store.companyId) ??
    store.data.companies[0];
  const pageInfo = useMemo(
    () =>
      navGroups
        .flatMap((group) => group.items)
        .find((item) => item.id === section),
    [section],
  );
  const unreadCount = store.companyData.notifications.filter(
    (x) => !x.read,
  ).length;

  useEffect(() => {
    try {
      setCollapsed(
        localStorage.getItem("nizam-erp-sidebar-collapsed") === "true",
      );
    } catch {
      setCollapsed(false);
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("nizam-erp-sidebar-collapsed", String(collapsed));
    } catch {
      /* Storage may be disabled by the browser. */
    }
  }, [collapsed]);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );
  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.querySelector<HTMLInputElement>(".top-search-input")?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);
  const announce = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3400);
  }, []);

  const searchResults = useMemo<SearchResult[]>(() => {
    const term = search.trim().toLowerCase();
    if (!term) return [];
    const rows: SearchResult[] = [
      ...store.companyData.workers.map((x) => ({
        label: getWorkerName(x),
        detail: `${x.workerCode} · ${x.nationality}`,
        section: "workers",
      })),
      ...store.companyData.clients.map((x) => ({
        label: x.name,
        detail: `${x.code} · Client`,
        section: "clients",
      })),
      ...store.companyData.projects.map((x) => ({
        label: x.name,
        detail: `${x.code} · ${store.companyData.clients.find((c) => c.id === x.clientId)?.name ?? "Project"}`,
        section: "projects",
      })),
      ...store.companyData.sites.map((x) => ({
        label: x.name,
        detail: `${x.code} · ${x.city}`,
        section: "sites",
      })),
      ...store.companyData.vendors.map((x) => ({
        label: x.name,
        detail: `${x.code} · Vendor`,
        section: "vendors",
      })),
      ...store.companyData.invoices.map((x) => ({
        label: x.invoiceNo,
        detail: `${store.companyData.clients.find((c) => c.id === x.clientId)?.name ?? "Client"} · SAR ${Math.round(x.total - x.paid - (x.credited ?? 0)).toLocaleString()}`,
        section: "invoices",
      })),
      ...store.companyData.purchaseOrders.map((x) => ({
        label: x.poNo,
        detail: `${store.companyData.clients.find((c) => c.id === x.clientId)?.name ?? "Client"} · Purchase order`,
        section: "purchase-orders",
      })),
      ...store.companyData.quotations.map((x) => ({
        label: x.quoteNo,
        detail: `${store.companyData.clients.find((c) => c.id === x.clientId)?.name ?? "Client"} · Quotation`,
        section: "quotations",
      })),
    ];
    return rows
      .filter((x) => `${x.label} ${x.detail}`.toLowerCase().includes(term))
      .slice(0, 8);
  }, [search, store.companyData]);

  const navigate = (target: string) => {
    setSection(target);
    setMobileOpen(false);
    setSearch("");
    setQuickOpen(false);
    setProfileOpen(false);
  };
  const quickCreate = (target: string) => {
    setSection(target);
    setCreateRequest({ section: target, token: Date.now() });
    setQuickOpen(false);
    setMobileOpen(false);
  };
  const handleSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (
      event.key === "Enter" &&
      !event.nativeEvent.isComposing &&
      event.keyCode !== 229 &&
      searchResults[0]
    ) {
      event.preventDefault();
      navigate(searchResults[0].section);
    }
    if (event.key === "Escape") setSearch("");
  };

  return (
    <div className="erp-app">
      <aside
        className={`erp-sidebar ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
      >
        <div className="sidebar-brand">
          <div className="brand-mark">N</div>
          {!collapsed && (
            <div className="brand-copy">
              <strong>Nizam</strong>
              <span>WORKFORCE ERP</span>
            </div>
          )}
          <button
            className="sidebar-collapse"
            type="button"
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
          <button
            className="mobile-close"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X />
          </button>
        </div>
        <div className="sidebar-company">
          <span className="company-avatar">
            {currentCompany.shortName.slice(0, 1)}
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <strong className="block truncate">
                {currentCompany.shortName} Group
              </strong>
              <span>{currentCompany.city} · KSA</span>
            </div>
          )}
          {!collapsed && <span className="company-dot" />}
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <button
                className="nav-group-title"
                title={collapsed ? group.label : undefined}
                onClick={() =>
                  setExpandedGroups((values) =>
                    values.includes(group.label)
                      ? values.filter((x) => x !== group.label)
                      : [...values, group.label],
                  )
                }
              >
                {!collapsed && <span>{group.label}</span>}
                {!collapsed &&
                  (expandedGroups.includes(group.label) ? (
                    <ChevronDown />
                  ) : (
                    <ChevronRight />
                  ))}
              </button>
              {(collapsed || expandedGroups.includes(group.label)) && (
                <div className="nav-items">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={collapsed ? item.label : undefined}
                        aria-current={section === item.id ? "page" : undefined}
                        className={`nav-item ${section === item.id ? "active" : ""}`}
                        onClick={() => navigate(item.id)}
                      >
                        <Icon aria-hidden="true" />
                        <span>{item.label}</span>
                        {item.id === "notifications" && unreadCount > 0 && (
                          <i className="nav-unread" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button
            className="profile-trigger"
            type="button"
            title={
              collapsed ? "Nadia Al-Salem · Operations Director" : undefined
            }
            onClick={() => setProfileOpen((value) => !value)}
          >
            <span className="profile-avatar">NA</span>
            {!collapsed && (
              <span className="min-w-0 flex-1 text-left">
                <strong className="block truncate">Nadia Al-Salem</strong>
                <small>Operations Director</small>
              </span>
            )}
            {!collapsed && <ChevronDown />}
          </button>
          {profileOpen && (
            <div className="profile-popover">
              <strong>Nadia Al-Salem</strong>
              <span>Operations Director</span>
              <button onClick={() => navigate("users-roles")}>
                Manage users & roles
              </button>
              <button onClick={() => navigate("company-settings")}>
                Company settings
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  announce("You are using the Nizam ERP demo workspace.");
                }}
              >
                Demo workspace information
              </button>
            </div>
          )}
        </div>
      </aside>
      {mobileOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div className={`erp-main ${collapsed ? "sidebar-small" : ""}`}>
        <header className="erp-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight />
              <strong>
                {section === "dashboard"
                  ? "Dashboard"
                  : (pageInfo?.label ?? "Workspace")}
              </strong>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="global-search">
              <Search className="search-prefix" />
              <Input
                aria-label="Search workers, clients, invoices and more"
                placeholder="Search anything..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={handleSearchKey}
                className="top-search-input"
              />
              <kbd>⌘ K</kbd>
              {search.trim() && (
                <div
                  className="search-results"
                  role="listbox"
                  aria-label="Search results"
                >
                  {searchResults.length ? (
                    searchResults.map((result, index) => (
                      <button
                        key={`${result.section}-${result.label}-${index}`}
                        role="option"
                        aria-selected="false"
                        onClick={() => navigate(result.section)}
                      >
                        <span className="search-result-icon">
                          <Search />
                        </span>
                        <span className="min-w-0 flex-1 text-left">
                          <strong className="block truncate">
                            {result.label}
                          </strong>
                          <small className="block truncate">
                            {result.detail}
                          </small>
                        </span>
                        <span className="search-category">
                          {result.section.replaceAll("-", " ")}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="search-empty">
                      No records match &quot;{search}&quot;
                    </div>
                  )}
                </div>
              )}
            </div>
            <label className="sr-only" htmlFor="company-select">
              Current company
            </label>
            <select
              id="company-select"
              className="company-select"
              value={store.companyId}
              onChange={(event) => store.setCompanyId(event.target.value)}
            >
              {store.data.companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.shortName}
                </option>
              ))}
            </select>
            <div className="quick-wrap">
              <Button
                variant="outline"
                size="sm"
                className="quick-button"
                onClick={() => setQuickOpen((value) => !value)}
              >
                <span className="quick-plus">+</span>
                <span className="quick-label">Quick create</span>
                <ChevronDown data-icon="inline-end" />
              </Button>
              {quickOpen && (
                <div className="quick-menu">
                  <div className="quick-menu-heading">Create something new</div>
                  <div className="quick-menu-grid">
                    {quickActions.map((action) => (
                      <button
                        key={action.section}
                        onClick={() => quickCreate(action.section)}
                      >
                        <span className="quick-menu-icon">
                          <FileText />
                        </span>
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button
              className="top-icon-button notification-button"
              aria-label={`${unreadCount} unread notifications`}
              title="Notifications"
              onClick={() => navigate("notifications")}
            >
              <Bell />
              {unreadCount > 0 && <i>{unreadCount}</i>}
            </button>
            <button
              className="top-icon-button"
              aria-label="Help and support"
              title="Help"
              onClick={() => setHelpOpen(true)}
            >
              <BadgeHelp />
            </button>
            <button
              className="top-avatar"
              aria-label="Open user profile"
              title="User profile"
              onClick={() => setProfileOpen((value) => !value)}
            >
              NA
            </button>
          </div>
        </header>
        {profileOpen && (
          <div className="top-profile-popover">
            <strong>Nadia Al-Salem</strong>
            <span>nadia.alsalem@nizam.example.sa</span>
            <button onClick={() => navigate("users-roles")}>
              User & role settings
            </button>
            <button onClick={() => navigate("company-settings")}>
              Company preferences
            </button>
          </div>
        )}
        <main className="erp-content">
          {section === "dashboard" ? (
            <ErpDashboard
              data={store.data}
              companyId={store.companyId}
              onNavigate={navigate}
            />
          ) : (
            <ErpWorkspace
              section={section}
              data={store.data}
              companyId={store.companyId}
              store={store}
              onToast={announce}
              onNavigate={navigate}
              createRequest={createRequest}
            />
          )}
        </main>
        <footer className="erp-footer">
          <span>© 2026 Nizam Integrated Services</span>
          <span>
            ERP prototype · Saudi Arabia <i>·</i> SAR
          </span>
        </footer>
      </div>
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Workspace help</DialogTitle>
            <DialogDescription>
              Quick guidance for the Nizam workforce and rental ERP demo.
            </DialogDescription>
          </DialogHeader>
          <div className="help-content">
            <div>
              <strong>Navigate modules</strong>
              <span>
                Use the left menu to move between workforce, sales, finance and
                administration workspaces.
              </span>
            </div>
            <div>
              <strong>Find records</strong>
              <span>
                Search workers, clients, projects, sites, vendors, quotations,
                purchase orders and invoices from the top bar.
              </span>
            </div>
            <div>
              <strong>Prototype data</strong>
              <span>
                Changes are saved in this browser. Demo figures use fictional
                Saudi business records and can be reset by clearing this
                site&apos;s browser storage.
              </span>
            </div>
          </div>
          <Button className="w-full" onClick={() => setHelpOpen(false)}>
            Got it
          </Button>
        </DialogContent>
      </Dialog>
      {toast && (
        <div className="erp-toast" role="status" aria-live="polite">
          <span className="toast-check">✓</span>
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X />
          </button>
        </div>
      )}
    </div>
  );
}
