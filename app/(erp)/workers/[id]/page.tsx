import type { Metadata } from "next";
import { WorkerDetailView } from "@/components/erp/views/worker-detail";

export const metadata: Metadata = { title: "Worker profile" };

export default function Page() {
  return <WorkerDetailView />;
}
