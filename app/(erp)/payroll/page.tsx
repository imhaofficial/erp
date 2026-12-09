import type { Metadata } from "next";
import { PayrollView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Payroll" };

export default function Page() {
  return <PayrollView />;
}
