import type { Metadata } from "next";
import { DocumentSettingsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Document settings" };

export default function Page() {
  return <DocumentSettingsView />;
}
