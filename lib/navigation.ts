import {
  Activity,
  Banknote,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarCheck2,
  CalendarDays,
  ChartColumnIncreasing,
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
  Receipt,
  Settings2,
  ShieldCheck,
  Truck,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  keywords?: string;
};

export type NavGroup = { label: string; items: NavItem[] };

export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Workforce",
    items: [
      { href: "/workers", label: "Workers", icon: UsersRound },
      { href: "/worker-documents", label: "Worker Documents", icon: FileArchive },
      { href: "/designations", label: "Designations", icon: ContactRound },
      { href: "/assignments", label: "Assignments", icon: BriefcaseBusiness },
      { href: "/attendance", label: "Attendance", icon: CalendarCheck2 },
      { href: "/timesheets", label: "Timesheets", icon: ClipboardCheck },
      { href: "/payroll", label: "Payroll", icon: WalletCards },
      { href: "/advances", label: "Advances", icon: HandCoins },
      { href: "/allowances-deductions", label: "Allowances & Deductions", icon: Coins },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/clients", label: "Clients", icon: Building2 },
      { href: "/projects", label: "Projects", icon: ClipboardList },
      { href: "/sites", label: "Sites", icon: HardHat },
      { href: "/contracts", label: "Contracts", icon: FileCheck2 },
      { href: "/vendors", label: "Vendors", icon: Truck },
    ],
  },
  {
    label: "Sales & operations",
    items: [
      { href: "/quotations", label: "Quotations", icon: FileText },
      { href: "/purchase-orders", label: "Client Purchase Orders", icon: FileCheck2 },
      { href: "/delivery-notes", label: "Delivery Notes", icon: FileClock },
      { href: "/invoices", label: "Invoices", icon: Receipt },
      { href: "/receipts", label: "Receipts", icon: Banknote },
      { href: "/credit-notes", label: "Credit Notes", icon: FileArchive },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/expenses", label: "Expenses", icon: CircleDollarSign },
      { href: "/vendor-bills", label: "Vendor Bills", icon: FileText },
      { href: "/vendor-payments", label: "Vendor Payments", icon: WalletCards },
      { href: "/financial-overview", label: "Financial Overview", icon: ChartColumnIncreasing },
      { href: "/profitability-reports", label: "Profitability Reports", icon: Activity },
    ],
  },
  {
    label: "Reports",
    items: [
      { href: "/workforce-reports", label: "Workforce Reports", icon: UsersRound },
      { href: "/attendance-reports", label: "Attendance Reports", icon: CalendarDays },
      { href: "/payroll-reports", label: "Payroll Reports", icon: Coins },
      { href: "/client-reports", label: "Client Reports", icon: Building2 },
      { href: "/revenue-reports", label: "Revenue Reports", icon: ChartColumnIncreasing },
      { href: "/outstanding-reports", label: "Outstanding Reports", icon: FileClock },
      { href: "/document-expiry-reports", label: "Document Expiry Reports", icon: FileArchive },
    ],
  },
  {
    label: "Administration",
    items: [
      { href: "/users-roles", label: "Users & Roles", icon: ShieldCheck },
      { href: "/notifications", label: "Notifications", icon: Bell },
      { href: "/audit-logs", label: "Audit Logs", icon: Activity },
      { href: "/company-settings", label: "Company Settings", icon: Settings2 },
      { href: "/document-settings", label: "Document Settings", icon: FileCheck2 },
    ],
  },
];

export const allNavItems = navGroups.flatMap((group) => group.items);

export function findNavItem(pathname: string): NavItem | undefined {
  const clean = pathname.replace(/\/$/, "");
  return (
    allNavItems.find((item) => item.href === clean) ??
    allNavItems
      .filter((item) => item.href !== "/dashboard")
      .find((item) => clean.startsWith(`${item.href}/`))
  );
}

export const quickActions = [
  { label: "Add worker", href: "/workers?new=1", section: "Workers" },
  { label: "Mark attendance", href: "/attendance?new=1", section: "Attendance" },
  { label: "Create invoice", href: "/invoices?new=1", section: "Invoices" },
  { label: "Record receipt", href: "/receipts?new=1", section: "Receipts" },
  { label: "Create quotation", href: "/quotations?new=1", section: "Quotations" },
  { label: "Add expense", href: "/expenses?new=1", section: "Expenses" },
  { label: "Run payroll", href: "/payroll", section: "Payroll" },
  { label: "Add client", href: "/clients?new=1", section: "Clients" },
  { label: "Upload document", href: "/worker-documents?new=1", section: "Documents" },
  { label: "Add assignment", href: "/assignments?new=1", section: "Assignments" },
];
