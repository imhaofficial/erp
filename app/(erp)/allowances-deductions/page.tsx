import type { Metadata } from "next";
import { AllowancesDeductionsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Allowances & deductions" };

export default function Page() {
  return <AllowancesDeductionsView />;
}
