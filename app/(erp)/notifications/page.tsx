import type { Metadata } from "next";
import { NotificationsView } from "@/components/erp/views";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
  return <NotificationsView />;
}
