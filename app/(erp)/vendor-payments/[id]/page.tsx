import type { Metadata } from "next";
import { GenericDocumentDetailView } from "@/components/erp/views/generic-detail";

export const metadata: Metadata = { title: "VendorPayments" };

export default function Page() {
  return <GenericDocumentDetailView moduleKey="vendor-payments" />;
}
