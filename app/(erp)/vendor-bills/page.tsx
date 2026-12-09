import type { Metadata } from "next";
import { VendorBillsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Vendor bills" };

export default function Page() {
  return <VendorBillsView />;
}
