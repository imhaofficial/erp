import type { Metadata } from "next";
import { PurchaseOrdersView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Client purchase orders" };

export default function Page() {
  return <PurchaseOrdersView />;
}
