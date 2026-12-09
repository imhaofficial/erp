import type { Metadata } from "next";
import { UsersRolesView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Users & roles" };

export default function Page() {
  return <UsersRolesView />;
}
