import type { Metadata } from "next";
import { ContractsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Contracts" };

export default function Page() {
  return <ContractsView />;
}
