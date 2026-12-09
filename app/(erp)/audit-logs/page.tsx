import type { Metadata } from "next";
import { AuditLogsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Audit logs" };

export default function Page() {
  return <AuditLogsView />;
}
