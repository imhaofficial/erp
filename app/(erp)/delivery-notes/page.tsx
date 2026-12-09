import type { Metadata } from "next";
import { DeliveryNotesView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Delivery notes" };

export default function Page() {
  return <DeliveryNotesView />;
}
