import type { Metadata } from "next";
import { ProjectDetailView } from "@/components/erp/views/project-detail";

export const metadata: Metadata = { title: "Project dashboard" };

export default function Page() {
  return <ProjectDetailView />;
}
