import type { Metadata } from "next";
import { CompanySettingsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Company settings" };

export default function Page() {
  return <CompanySettingsView />;
}
