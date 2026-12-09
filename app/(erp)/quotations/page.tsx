import type { Metadata } from "next";
import { QuotationsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Quotations" };

export default function Page() {
  return <QuotationsView />;
}
