import type { Metadata } from "next";
import { WorkforceReportsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Workforce reports" };

export default function Page() {
  return <WorkforceReportsView />;
}
