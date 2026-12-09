export function escapeCell(value: unknown) {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function downloadCsv(
  rows: Record<string, unknown>[],
  filename: string,
) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => headers.map((header) => escapeCell(row[header])).join(",")),
  ].join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function printPage() {
  window.print();
}

export function downloadTextFile(content: string, filename: string, mime = "text/plain") {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/** Simple mock "WPS SIF"-style export used by the payroll prototype. */
export function buildWpsFile(rows: { workerCode: string; name: string; iban: string; net: number; month: string }[]) {
  const header = "EmployeeCode,Name,IBAN,NetSalary,Currency,PayPeriod";
  const body = rows
    .map((row) => [row.workerCode, row.name, row.iban, row.net.toFixed(2), "SAR", row.month].join(","))
    .join("\n");
  return [header, body].join("\n");
}
