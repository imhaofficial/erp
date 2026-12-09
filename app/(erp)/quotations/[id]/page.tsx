import type { Metadata } from "next";
import { QuotationDetailView } from "@/components/erp/views/quotation-detail";

export const metadata: Metadata = { title: "Quotation" };

export default function Page() {
  return <QuotationDetailView />;
}
