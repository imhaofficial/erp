import type { Metadata } from "next";
import { FinancialOverviewView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Financial overview" };

export default function Page() {
  return <FinancialOverviewView />;
}
