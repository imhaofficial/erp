import type { Metadata } from "next";
import { VendorDetailView } from "@/components/erp/views/vendor-detail";

export const metadata: Metadata = { title: "Vendor" };

export default function Page() {
  return <VendorDetailView />;
}
