import type { Metadata } from "next";
import { VendorsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Vendors" };

export default function Page() {
  return <VendorsView />;
}
