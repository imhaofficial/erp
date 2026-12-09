import type { Metadata } from "next";
import { AttendanceView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Attendance" };

export default function Page() {
  return <AttendanceView />;
}
