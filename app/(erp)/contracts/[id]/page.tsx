import type { Metadata } from "next";
import { ContractDetailView } from "@/components/erp/views/contract-detail";

export const metadata: Metadata = { title: "Contract" };

export default function Page() {
  return <ContractDetailView />;
}
