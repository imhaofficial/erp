import type { Metadata } from "next";
import { DesignationsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Designations" };

export default function Page() {
  return <DesignationsView />;
}
