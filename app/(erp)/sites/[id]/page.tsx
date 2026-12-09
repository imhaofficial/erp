import type { Metadata } from "next";
import { SiteDetailView } from "@/components/erp/views/site-detail";

export const metadata: Metadata = { title: "Site" };

export default function Page() {
  return <SiteDetailView />;
}
