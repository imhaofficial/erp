import type { Metadata } from "next";
import { InvoiceDetailView } from "@/components/erp/views/invoice-detail";

export const metadata: Metadata = { title: "Tax invoice" };

export default function Page() {
  return <InvoiceDetailView />;
}
