import type { Metadata } from "next";
import { WorkerDocumentsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Worker documents" };

export default function Page() {
  return <WorkerDocumentsView />;
}
