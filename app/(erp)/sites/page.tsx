import type { Metadata } from "next";
import { SitesView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Sites" };

export default function Page() {
  return <SitesView />;
}
