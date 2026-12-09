import type { Metadata } from "next";
import { ProfitabilityReportsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Profitability reports" };

export default function Page() {
  return <ProfitabilityReportsView />;
}
