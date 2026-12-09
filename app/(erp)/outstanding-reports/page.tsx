import type { Metadata } from "next";
import { OutstandingReportsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Outstanding reports" };

export default function Page() {
  return <OutstandingReportsView />;
}
