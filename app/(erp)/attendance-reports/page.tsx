import type { Metadata } from "next";
import { AttendanceReportsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Attendance reports" };

export default function Page() {
  return <AttendanceReportsView />;
}
