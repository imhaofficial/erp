import type { Metadata } from "next";
import { ClientReportsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Client reports" };

export default function Page() {
  return <ClientReportsView />;
}
