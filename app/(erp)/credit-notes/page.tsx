import type { Metadata } from "next";
import { CreditNotesView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Credit notes" };

export default function Page() {
  return <CreditNotesView />;
}
