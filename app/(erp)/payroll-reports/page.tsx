import type { Metadata } from "next";
import { PayrollReportsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Payroll reports" };

export default function Page() {
  return <PayrollReportsView />;
}
