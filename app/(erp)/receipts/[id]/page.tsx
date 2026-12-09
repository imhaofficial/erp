import type { Metadata } from "next";
import { GenericDocumentDetailView } from "@/components/erp/views/generic-detail";

export const metadata: Metadata = { title: "Receipts" };

export default function Page() {
  return <GenericDocumentDetailView moduleKey="receipts" />;
}
