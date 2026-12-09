import type { Metadata } from "next";
import { DocumentExpiryReportsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Document expiry reports" };

export default function Page() {
  return <DocumentExpiryReportsView />;
}
