import type { Metadata } from "next";
import { AssignmentsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Assignments" };

export default function Page() {
  return <AssignmentsView />;
}
