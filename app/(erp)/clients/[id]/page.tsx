import type { Metadata } from "next";
import { ClientDetailView } from "@/components/erp/views/client-detail";

export const metadata: Metadata = { title: "Client profile" };

export default function Page() {
  return <ClientDetailView />;
}
