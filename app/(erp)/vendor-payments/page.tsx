import type { Metadata } from "next";
import { VendorPaymentsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Vendor payments" };

export default function Page() {
  return <VendorPaymentsView />;
}
