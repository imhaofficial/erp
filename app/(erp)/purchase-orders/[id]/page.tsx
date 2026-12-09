import type { Metadata } from "next";
import { GenericDocumentDetailView } from "@/components/erp/views/generic-detail";

export const metadata: Metadata = { title: "PurchaseOrders" };

export default function Page() {
  return <GenericDocumentDetailView moduleKey="purchase-orders" />;
}
