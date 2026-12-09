import type {
  Attendance,
  CreditNote,
  DemoData,
  Invoice,
  PayrollLine,
  Receipt,
  Timesheet,
  VendorBill,
  VendorPayment,
  WorkerDocument,
} from "@/lib/ksa-data";
import { daysUntil } from "@/lib/ksa-data";

export const CURRENT_MONTH = "2026-12";
export const PREVIOUS_MONTH = "2026-11";
export const REPORT_START = "2026-10-01";
export const REPORT_END = "2026-12-09";

export const invoiceBalance = (invoice: Invoice) =>
  Math.max(0, invoice.total - invoice.paid - (invoice.credited ?? 0));

export const billBalance = (bill: VendorBill) => Math.max(0, bill.total - bill.paid);

export const inRange = (value: string, start: string, end: string) => {
  const date = value.slice(0, 10);
  return date >= start && date <= end;
};

export function documentBucket(document: WorkerDocument): "Expired" | "7 days" | "30 days" | "60 days" | "Valid" {
  const days = daysUntil(document.expiryDate);
  if (days < 0) return "Expired";
  if (days <= 7) return "7 days";
  if (days <= 30) return "30 days";
  if (days <= 60) return "60 days";
  return "Valid";
}

export function revenueMetrics(data: DemoData, start = REPORT_START, end = REPORT_END) {
  const invoices = data.invoices.filter((x) => inRange(x.date, start, end));
  const receipts = data.receipts.filter((x) => inRange(x.date, start, end));
  const invoiced = invoices.reduce((sum, x) => sum + x.total, 0);
  const credited = data.creditNotes
    .filter((x) => x.status !== "Draft" && x.status !== "Void" && inRange(x.date, start, end))
    .reduce((sum, x) => sum + x.total, 0);
  const collected = receipts.reduce((sum, x) => sum + x.amount, 0);
  const outstanding = data.invoices.reduce((sum, x) => sum + invoiceBalance(x), 0);
  const overdue = data.invoices
    .filter((x) => invoiceBalance(x) > 0 && daysUntil(x.dueDate) < 0)
    .reduce((sum, x) => sum + invoiceBalance(x), 0);
  return { invoices, receipts, invoiced, credited, collected, outstanding, overdue, netRevenue: invoiced - credited };
}

export function expenseMetrics(data: DemoData, start = REPORT_START, end = REPORT_END) {
  const approved = data.expenses.filter(
    (x) => x.status === "Approved" || x.status === "Reimbursed",
  );
  const inPeriod = approved.filter((x) => inRange(x.date, start, end));
  const bills = data.vendorBills.filter((x) => inRange(x.billDate, start, end));
  const billTotal = bills.reduce((sum, x) => sum + x.total, 0);
  const expensesTotal = inPeriod.reduce((sum, x) => sum + x.amount, 0);
  return {
    expenses: inPeriod,
    bills,
    expensesTotal,
    billTotal,
    total: expensesTotal + billTotal,
  };
}

export function payableMetrics(data: DemoData) {
  const payable = data.vendorBills.reduce((sum, x) => sum + billBalance(x), 0);
  const overdue = data.vendorBills
    .filter((x) => billBalance(x) > 0 && daysUntil(x.dueDate) < 0)
    .reduce((sum, x) => sum + billBalance(x), 0);
  const paid = data.vendorPayments.reduce((sum, x) => sum + x.amount, 0);
  return { payable, overdue, paid };
}

export function payrollMetrics(data: DemoData, month = PREVIOUS_MONTH) {
  const rows = data.payroll.filter((x) => x.month === month);
  return {
    rows,
    gross: rows.reduce((sum, x) => sum + x.grossSalary, 0),
    net: rows.reduce((sum, x) => sum + x.netSalary, 0),
    deductions: rows.reduce((sum, x) => sum + x.totalDeductions, 0),
    overtime: rows.reduce((sum, x) => sum + x.overtimeAmount, 0),
    allowances: rows.reduce(
      (sum, x) => sum + x.housingAllowance + x.transportAllowance + x.foodAllowance + x.siteAllowance + x.otherAllowances,
      0,
    ),
    paid: rows.filter((x) => x.status === "Paid").length,
    pending: rows.filter((x) => x.status !== "Paid").length,
  };
}

export function workforceMetrics(data: DemoData) {
  const workers = data.workers;
  return {
    total: workers.length,
    active: workers.filter((x) => x.status === "Active").length,
    onLeave: workers.filter((x) => x.status === "On Leave").length,
    inactive: workers.filter((x) => x.status === "Inactive" || x.status === "Archived").length,
    allocated: new Set(data.assignments.filter((x) => x.status === "Active").map((x) => x.workerId)).size,
    siteCount: data.sites.filter((x) => x.status === "Active").length,
  };
}

export function monthlySeries(rows: { date: string; value: number }[]) {
  const map = new Map<string, number>();
  rows.forEach((row) => {
    const key = row.date.slice(0, 7);
    map.set(key, (map.get(key) ?? 0) + row.value);
  });
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, value]) => ({ month, value }));
}

export function attendanceRate(rows: Attendance[]) {
  if (!rows.length) return 0;
  const present = rows.filter(
    (x) => x.status === "Present" || x.status === "Late" || x.status === "Half day",
  ).length;
  return Math.round((present / rows.length) * 100);
}

export function timesheetTotals(rows: Timesheet[]) {
  return {
    regular: rows.reduce((sum, x) => sum + x.regularHours, 0),
    overtime: rows.reduce((sum, x) => sum + x.overtimeHours, 0),
    pending: rows.filter((x) => x.status === "Submitted").length,
    approved: rows.filter((x) => x.status === "Approved").length,
  };
}

export function receivableAgeing(invoices: Invoice[]) {
  const buckets = [
    { label: "Current", min: -10_000, max: 0, amount: 0, count: 0 },
    { label: "1–30 days", min: 1, max: 30, amount: 0, count: 0 },
    { label: "31–60 days", min: 31, max: 60, amount: 0, count: 0 },
    { label: "61–90 days", min: 61, max: 90, amount: 0, count: 0 },
    { label: "90+ days", min: 91, max: 100_000, amount: 0, count: 0 },
  ];
  invoices.forEach((invoice) => {
    const balance = invoiceBalance(invoice);
    if (balance <= 0) return;
    const overdueDays = -daysUntil(invoice.dueDate);
    const bucket = buckets.find((b) => overdueDays >= b.min && overdueDays <= b.max) ?? buckets[4];
    bucket.amount += balance;
    bucket.count += 1;
  });
  return buckets;
}

export function payableAgeing(bills: VendorBill[]) {
  const buckets = [
    { label: "Current", min: -10_000, max: 0, amount: 0, count: 0 },
    { label: "1–30 days", min: 1, max: 30, amount: 0, count: 0 },
    { label: "31–60 days", min: 31, max: 60, amount: 0, count: 0 },
    { label: "61–90 days", min: 61, max: 90, amount: 0, count: 0 },
    { label: "90+ days", min: 91, max: 100_000, amount: 0, count: 0 },
  ];
  bills.forEach((bill) => {
    const balance = billBalance(bill);
    if (balance <= 0) return;
    const overdueDays = -daysUntil(bill.dueDate);
    const bucket = buckets.find((b) => overdueDays >= b.min && overdueDays <= b.max) ?? buckets[4];
    bucket.amount += balance;
    bucket.count += 1;
  });
  return buckets;
}

export function profitByProject(data: DemoData) {
  return data.projects.map((project) => {
    const invoices = data.invoices.filter((x) => x.projectId === project.id);
    const revenue = invoices.reduce((sum, x) => sum + x.total, 0);
    const bills = data.vendorBills.filter((x) => x.companyId === project.companyId);
    const expenses = data.expenses.filter((x) => x.projectId === project.id);
    const labour = data.payroll
      .filter((row) =>
        data.workers.some(
          (worker) => worker.id === row.workerId && worker.projectId === project.id,
        ),
      )
      .reduce((sum, row) => sum + row.grossSalary, 0);
    const directCost = expenses.reduce((sum, x) => sum + x.amount, 0);
    const allocatedBills = bills.length
      ? bills.reduce((sum, x) => sum + x.total, 0) * 0.08
      : 0;
    const cost = directCost + labour * 0.35 + allocatedBills;
    const profit = revenue - cost;
    return {
      project,
      revenue,
      cost,
      profit,
      margin: revenue ? Math.round((profit / revenue) * 100) : 0,
        budgetUsage: project.budget ? Math.round((cost / project.budget) * 100) : 0,
    };
  });
}

export function profitByClient(data: DemoData) {
  const byProject = profitByProject(data);
  return data.clients.map((client) => {
    const rows = byProject.filter((row) => row.project.clientId === client.id);
    const revenue = rows.reduce((sum, row) => sum + row.revenue, 0);
    const cost = rows.reduce((sum, row) => sum + row.cost, 0);
    const outstanding = data.invoices
      .filter((x) => x.clientId === client.id)
      .reduce((sum, x) => sum + invoiceBalance(x), 0);
    return {
      client,
      projects: rows.length,
      revenue,
      cost,
      profit: revenue - cost,
      margin: revenue ? Math.round(((revenue - cost) / revenue) * 100) : 0,
      outstanding,
    };
  });
}

export function clientBalance(data: DemoData, clientId: string) {
  return data.invoices
    .filter((x) => x.clientId === clientId)
    .reduce((sum, x) => sum + invoiceBalance(x), 0);
}

export function vendorBalance(data: DemoData, vendorId: string) {
  return data.vendorBills
    .filter((x) => x.vendorId === vendorId)
    .reduce((sum, x) => sum + billBalance(x), 0);
}

export function vatSummary(data: DemoData) {
  const output = data.invoices.reduce((sum, x) => sum + x.vat, 0);
  const outputCredits = data.creditNotes
    .filter((x) => x.status !== "Draft" && x.status !== "Void")
    .reduce((sum, x) => sum + x.vat, 0);
  const input = data.vendorBills.reduce((sum, x) => sum + x.vat, 0);
  const expenses = data.expenses.reduce((sum, x) => sum + x.vat, 0);
  return {
    output: output - outputCredits,
    input: input + expenses,
    payable: Math.max(0, output - outputCredits - input - expenses),
  };
}

export type { PayrollLine, Receipt, CreditNote, VendorPayment };
