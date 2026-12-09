import type { Metadata } from "next";
import { AdvancesView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Salary advances" };

export default function Page() {
  return <AdvancesView />;
}
