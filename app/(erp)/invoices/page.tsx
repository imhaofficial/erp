import type { Metadata } from "next";
import { InvoicesView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Tax invoices" };

export default function Page() {
  return <InvoicesView />;
}
