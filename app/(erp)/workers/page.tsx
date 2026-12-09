import type { Metadata } from "next";
import { WorkersView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Workers" };

export default function Page() {
  return <WorkersView />;
}
