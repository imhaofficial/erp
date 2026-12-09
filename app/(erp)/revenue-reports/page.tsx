import type { Metadata } from "next";
import { RevenueReportsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Revenue reports" };

export default function Page() {
  return <RevenueReportsView />;
}
