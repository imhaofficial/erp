/**
 * Nizam ERP — Saudi Arabian domain model.
 *
 * All records are fictional and generated locally for the frontend prototype.
 * No government (Absher, GOSI, ZATCA, Muqeem), bank or payment integrations
 * are implied by these types.
 */

export const REGIONS = [
  "Riyadh",
  "Makkah",
  "Madinah",
  "Eastern Province",
  "Al Qassim",
  "Asir",
  "Tabuk",
  "Hail",
  "Jazan",
  "Najran",
  "Al Bahah",
  "Al Jouf",
  "Northern Borders",
] as const;

/** Backwards-compatible alias so older imports keep working. */
export const EMIRATES = REGIONS;

export const CURRENCY = "SAR";
export const CURRENCY_SYMBOL = "SAR";
export const DEFAULT_VAT_RATE = 15;
export const TIMEZONE = "Asia/Riyadh";
export const COUNTRY_NAME = "Saudi Arabia";
export const COUNTRY_SHORT = "KSA";

export type Company = {
  id: string;
  legalName: string;
  tradeName: string;
  shortName: string;
  region: string;
  address: string;
  city: string;
  trn: string;
  phone: string;
  email: string;
  website: string;
  logoInitials: string;
  logoDataUrl?: string;
};

export type Designation = {
  id: string;
  code: string;
  title: string;
  department: string;
  description: string;
  minSalary: number;
  maxSalary: number;
  skills: string[];
  qualification: string;
  level: string;
  status: "Active" | "Inactive";
};

export type Worker = {
  id: string;
  companyId: string;
  code: string;
  firstName: string;
  middleName: string;
  lastName: string;
  nationality: string;
  dateOfBirth: string;
  gender: "Male" | "Female";
  designationId: string;
  department: string;
  employmentType: "Full time" | "Contract" | "Part time" | "Temporary";
  workerType: "Manpower" | "Rental";
  status: "Active" | "On Leave" | "Inactive" | "Archived";
  joiningDate: string;
  mobile: string;
  email: string;
  address: string;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  iqamaNumber: string;
  iqamaExpiry: string;
  passportNumber: string;
  passportExpiry: string;
  visaType: string;
  visaNumber: string;
  visaExpiry: string;
  workPermitNumber: string;
  workPermitExpiry: string;
  medicalExpiry: string;
  insuranceProvider: string;
  insurancePolicy: string;
  insuranceExpiry: string;
  drivingLicence: string;
  clientId: string;
  projectId: string;
  siteId: string;
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  foodAllowance: number;
  siteAllowance: number;
  hourlyRate: number;
  standardHours: number;
  weeklyDays: number;
  overtimePolicy: string;
  salaryType: "Monthly" | "Hourly" | "Daily";
  accommodation: string;
  accommodationStatus: "Company provided" | "Self arranged" | "Allowance";
  bankName: string;
  bankAccountName: string;
  iban: string;
  notes: string;
};

export type WorkerDocument = {
  id: string;
  companyId: string;
  workerId: string;
  type: string;
  category: string;
  number: string;
  issueDate: string;
  expiryDate: string;
  status: "Valid" | "Expiring soon" | "Expired" | "Pending verification";
  verifiedBy: string;
  fileName: string;
  uploadedAt: string;
  notes: string;
};

export type Client = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  type: "Company" | "Individual";
  contactPerson: string;
  contactTitle: string;
  phone: string;
  email: string;
  trn: string;
  billingAddress: string;
  region: string;
  paymentTerms: string;
  creditLimit: number;
  classification: "Platinum" | "Gold" | "Silver" | "Standard";
  status: "Active" | "Inactive";
  notes: string;
};

export type Project = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  clientId: string;
  manager: string;
  description: string;
  contractValue: number;
  budget: number;
  revenue: number;
  actualCost: number;
  startDate: string;
  endDate: string;
  status: "Active" | "On Hold" | "Completed" | "Cancelled";
  progress: number;
};

export type Site = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  projectId: string;
  clientId: string;
  region: string;
  location: string;
  supervisor: string;
  contactPhone: string;
  headcount: number;
  shift: string;
  status: "Active" | "Inactive" | "Completed";
  startDate: string;
};

export type Contract = {
  id: string;
  companyId: string;
  contractNo: string;
  title: string;
  clientId: string;
  projectId: string;
  value: number;
  startDate: string;
  endDate: string;
  scope: string;
  paymentTerms: string;
  retention: number;
  status: "Active" | "Expiring soon" | "Expired" | "Renewed" | "Terminated";
  milestones: { id: string; name: string; dueDate: string; amount: number; status: "Pending" | "In progress" | "Completed" | "Invoiced" }[];
  documents: { name: string; type: string; size: string }[];
};

export type Vendor = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  category: string;
  contactPerson: string;
  phone: string;
  email: string;
  trn: string;
  address: string;
  region: string;
  paymentTerms: string;
  bankName: string;
  iban: string;
  status: "Active" | "Inactive" | "Blacklisted";
};

export type Assignment = {
  id: string;
  companyId: string;
  workerId: string;
  clientId: string;
  projectId: string;
  siteId: string;
  contractId: string;
  role: string;
  shift: "Day" | "Night" | "General" | "Split";
  supervisor: string;
  startDate: string;
  endDate: string;
  billingRate: number;
  workerCost: number;
  status: "Active" | "Scheduled" | "Completed" | "Cancelled";
  notes: string;
};

export type Attendance = {
  id: string;
  companyId: string;
  workerId: string;
  projectId: string;
  siteId: string;
  date: string;
  status: "Present" | "Absent" | "Late" | "Half day" | "Leave" | "Holiday" | "Week off";
  clockIn: string;
  clockOut: string;
  regularHours: number;
  overtimeHours: number;
  shift: string;
  notes: string;
};

export type Timesheet = {
  id: string;
  companyId: string;
  workerId: string;
  projectId: string;
  siteId: string;
  periodStart: string;
  periodEnd: string;
  month: string;
  regularHours: number;
  overtimeHours: number;
  breakHours: number;
  totalHours: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  status: "Draft" | "Submitted" | "Approved" | "Rejected";
  submittedBy: string;
  reviewedBy: string;
  comments: string;
};

export type PayrollLine = {
  id: string;
  companyId: string;
  workerId: string;
  month: string;
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  foodAllowance: number;
  siteAllowance: number;
  daysWorked: number;
  overtimeHours: number;
  overtimeAmount: number;
  otherAllowances: number;
  absenceDeduction: number;
  advanceDeduction: number;
  otherDeductions: number;
  grossSalary: number;
  totalDeductions: number;
  netSalary: number;
  status: "Draft" | "Processing" | "Approved" | "Paid";
  wpsStatus: "Pending" | "Uploaded" | "Confirmed";
  paidOn: string;
};

export type Advance = {
  id: string;
  companyId: string;
  workerId: string;
  date: string;
  requestedAmount: number;
  approvedAmount: number;
  purpose: string;
  installments: number;
  installmentAmount: number;
  startMonth: string;
  remainingBalance: number;
  status: "Pending" | "Approved" | "Active" | "Settled" | "Rejected";
  approvedBy: string;
};

export type PayrollComponent = {
  id: string;
  companyId: string;
  name: string;
  type: "Allowance" | "Deduction";
  category: string;
  amount: number;
  basis: "Fixed" | "Percentage of basic";
  recurring: boolean;
  scope: "All workers" | "Designation" | "Worker" | "Project";
  scopeRef: string;
  effectiveFrom: string;
  effectiveTo: string;
  status: "Active" | "Inactive";
};

export type DocumentLine = {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  discount: number;
  vatRate: number;
};

export type Quotation = {
  id: string;
  companyId: string;
  quoteNo: string;
  clientId: string;
  projectId: string;
  date: string;
  validUntil: string;
  items: DocumentLine[];
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  status: "Draft" | "Sent" | "Accepted" | "Rejected" | "Expired";
  revision: number;
  terms: string;
};

export type PurchaseOrder = {
  id: string;
  companyId: string;
  poNo: string;
  clientId: string;
  projectId: string;
  siteId: string;
  quoteId: string;
  date: string;
  deliveryDate: string;
  items: DocumentLine[];
  subtotal: number;
  vat: number;
  total: number;
  invoiced: number;
  status: "Draft" | "Approved" | "Open" | "Delivered" | "Closed" | "Cancelled";
  approvedBy: string;
};

export type DeliveryNote = {
  id: string;
  companyId: string;
  noteNo: string;
  clientId: string;
  projectId: string;
  siteId: string;
  poId: string;
  date: string;
  items: DocumentLine[];
  deliveredBy: string;
  receivedBy: string;
  status: "Draft" | "Dispatched" | "Delivered" | "Acknowledged";
  notes: string;
};

export type Invoice = {
  id: string;
  companyId: string;
  invoiceNo: string;
  clientId: string;
  projectId: string;
  poId: string;
  date: string;
  dueDate: string;
  items: DocumentLine[];
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  paid: number;
  credited: number;
  paymentTerms: string;
  status: "Draft" | "Sent" | "Partially paid" | "Paid" | "Overdue" | "Void";
  notes: string;
};

export type Receipt = {
  id: string;
  companyId: string;
  receiptNo: string;
  clientId: string;
  invoiceId: string;
  date: string;
  method: "Bank transfer" | "Cheque" | "Cash" | "Card" | "Online";
  reference: string;
  amount: number;
  status: "Allocated" | "Unallocated";
  notes: string;
};

export type CreditNote = {
  id: string;
  companyId: string;
  creditNo: string;
  clientId: string;
  invoiceId: string;
  date: string;
  reason: string;
  items: DocumentLine[];
  subtotal: number;
  vat: number;
  total: number;
  status: "Draft" | "Issued" | "Applied" | "Void";
};

export type Expense = {
  id: string;
  companyId: string;
  expenseNo: string;
  category: string;
  date: string;
  description: string;
  vendorId: string;
  projectId: string;
  siteId: string;
  amount: number;
  vat: number;
  paymentMethod: string;
  paidBy: string;
  attachment: string;
  status: "Draft" | "Pending approval" | "Approved" | "Rejected" | "Reimbursed";
  approvedBy: string;
};

export type VendorBill = {
  id: string;
  companyId: string;
  billNo: string;
  vendorId: string;
  poRef: string;
  billDate: string;
  dueDate: string;
  items: DocumentLine[];
  subtotal: number;
  vat: number;
  total: number;
  paid: number;
  status: "Draft" | "Pending approval" | "Unpaid" | "Partially paid" | "Paid" | "Overdue";
  approvedBy: string;
};

export type VendorPayment = {
  id: string;
  companyId: string;
  paymentNo: string;
  vendorId: string;
  billId: string;
  date: string;
  method: string;
  reference: string;
  amount: number;
  status: "Allocated" | "Unallocated";
  notes: string;
};

export type Role = {
  id: string;
  name: string;
  description: string;
  permissions: Record<string, string[]>;
  users: number;
  system: boolean;
};

export type User = {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  status: "Active" | "Invited" | "Suspended";
  lastActive: string;
  joinedAt: string;
};

export type NotificationItem = {
  id: string;
  companyId: string;
  title: string;
  description: string;
  category: "Documents" | "Attendance" | "Timesheets" | "Payroll" | "Finance" | "System";
  priority: "High" | "Normal" | "Low";
  date: string;
  read: boolean;
  href: string;
};

export type AuditLog = {
  id: string;
  companyId: string;
  date: string;
  user: string;
  action: string;
  module: string;
  record: string;
  ip: string;
  details: string;
};

export type DocumentType = {
  id: string;
  name: string;
  category: string;
  required: boolean;
  trackExpiry: boolean;
  expiryWarningDays: number;
  verificationRequired: boolean;
  numberingPrefix: string;
  template: string;
  status: "Active" | "Inactive";
};

export type NumberingSeries = {
  id: string;
  document: string;
  prefix: string;
  nextNumber: number;
  padding: number;
  suffix: string;
  resetAnnually: boolean;
};

export type CompanySettings = {
  companyId: string;
  legalName: string;
  tradeName: string;
  region: string;
  address: string;
  poBox: string;
  trn: string;
  phone: string;
  email: string;
  currency: string;
  dateFormat: string;
  fiscalYearStart: string;
  timezone: string;
  vatRate: number;
  vatRegistration: string;
  invoicePrefix: string;
  paymentTerms: string;
  payrollDay: number;
  wpsProvider: string;
  overtimeMultiplier: number;
  workingDays: string;
  annualLeaveDays: number;
  documentAlertDays: number[];
  arabicDocuments: boolean;
  weekend: string;
};

export type DocumentNumbering = NumberingSeries;

export type DemoData = {
  companies: Company[];
  settings: CompanySettings[];
  designations: Designation[];
  workers: Worker[];
  workerDocuments: WorkerDocument[];
  clients: Client[];
  projects: Project[];
  sites: Site[];
  contracts: Contract[];
  vendors: Vendor[];
  assignments: Assignment[];
  attendance: Attendance[];
  timesheets: Timesheet[];
  payroll: PayrollLine[];
  advances: Advance[];
  payrollComponents: PayrollComponent[];
  quotations: Quotation[];
  purchaseOrders: PurchaseOrder[];
  deliveryNotes: DeliveryNote[];
  invoices: Invoice[];
  receipts: Receipt[];
  creditNotes: CreditNote[];
  expenses: Expense[];
  vendorBills: VendorBill[];
  vendorPayments: VendorPayment[];
  roles: Role[];
  users: User[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  documentTypes: DocumentType[];
  numberingSeries: NumberingSeries[];
  holidays: { id: string; name: string; date: string; type: string }[];
};

/* ─────────────────────────── Formatting ─────────────────────────── */

export const formatSAR = (amount: number, withSymbol = true) =>
  new Intl.NumberFormat("en-SA", {
    style: withSymbol ? "currency" : "decimal",
    currency: "SAR",
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);

export const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-SA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);

export const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-SA").format(Number.isFinite(value) ? value : 0);

export const formatDate = (value: string) => {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Riyadh",
  }).format(date);
};

export const formatDateTime = (value: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Riyadh",
  }).format(date);
};

export const formatMonth = (value: string) => {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 7)}-01T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Riyadh",
  }).format(date);
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

/** Hijri preview used on Saudi documents (Gregorian stays the system of record). */
export const formatHijri = (value: string) => {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat("en-SA-u-ca-islamic-umalqura", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Riyadh",
    }).format(date);
  } catch {
    return "—";
  }
};

export const daysUntil = (dateValue: string) => {
  if (!dateValue) return 0;
  const target = new Date(`${dateValue.slice(0, 10)}T23:59:59`);
  return Math.ceil((target.getTime() - Date.now()) / 86_400_000);
};

export const getWorkerName = (worker?: Worker | null) =>
  worker ? `${worker.firstName} ${worker.lastName}`.trim() : "—";

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export const lineTotal = (line: DocumentLine) =>
  Math.round(
    (line.quantity * line.rate * (1 - (line.discount || 0) / 100) +
      line.quantity * line.rate * (1 - (line.discount || 0) / 100) * (line.vatRate / 100)) *
      100,
  ) / 100;

export const documentTotals = (items: DocumentLine[]) => {
  const subtotal = items.reduce(
    (sum, line) => sum + line.quantity * line.rate * (1 - (line.discount || 0) / 100),
    0,
  );
  const vat = items.reduce(
    (sum, line) =>
      sum +
      line.quantity * line.rate * (1 - (line.discount || 0) / 100) * (line.vatRate / 100),
    0,
  );
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    vat: Math.round(vat * 100) / 100,
    total: Math.round((subtotal + vat) * 100) / 100,
  };
};

export type ModuleKey =
  | "dashboard"
  | "workers"
  | "worker-documents"
  | "designations"
  | "assignments"
  | "attendance"
  | "timesheets"
  | "payroll"
  | "advances"
  | "allowances-deductions"
  | "clients"
  | "projects"
  | "sites"
  | "contracts"
  | "vendors"
  | "quotations"
  | "purchase-orders"
  | "delivery-notes"
  | "invoices"
  | "receipts"
  | "credit-notes"
  | "expenses"
  | "vendor-bills"
  | "vendor-payments"
  | "financial-overview"
  | "profitability-reports"
  | "workforce-reports"
  | "attendance-reports"
  | "payroll-reports"
  | "client-reports"
  | "revenue-reports"
  | "outstanding-reports"
  | "document-expiry-reports"
  | "users-roles"
  | "notifications"
  | "audit-logs"
  | "company-settings"
  | "document-settings";

export type CollectionKey = keyof DemoData;
