import type { Metadata } from "next";
import { TimesheetsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Timesheets" };

export default function Page() {
  return <TimesheetsView />;
}
