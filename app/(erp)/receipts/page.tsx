import type { Metadata } from "next";
import { ReceiptsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Receipts" };

export default function Page() {
  return <ReceiptsView />;
}
