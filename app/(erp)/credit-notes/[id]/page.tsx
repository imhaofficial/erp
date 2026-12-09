import type { Metadata } from "next";
import { GenericDocumentDetailView } from "@/components/erp/views/generic-detail";

export const metadata: Metadata = { title: "CreditNotes" };

export default function Page() {
  return <GenericDocumentDetailView moduleKey="credit-notes" />;
}
