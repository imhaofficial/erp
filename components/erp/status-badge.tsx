import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

const success = ["active", "approved", "paid", "received", "accepted", "allocated", "valid", "completed", "delivered", "acknowledged", "confirmed", "issued", "applied", "settled", "sent", "reimbursed"];
const warning = ["pending approval", "pending signature", "processing", "expiring soon", "draft", "on hold", "partially paid", "ready", "pending", "submitted", "scheduled", "invited", "unpaid", "dispatched", "open", "uploaded", "renewed"];
const danger = ["overdue", "expired", "rejected", "inactive", "void", "absent", "suspended", "blacklisted", "terminated", "cancelled", "archived"];

export function statusTone(status: string): "success" | "warning" | "danger" | "neutral" | "info" {
  const value = String(status ?? "").toLowerCase();
  if (success.includes(value)) return "success";
  if (warning.includes(value)) return "warning";
  if (danger.includes(value)) return "danger";
  if (["on leave", "late", "half day", "high"].includes(value)) return "info";
  return "neutral";
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const tone = statusTone(status);
  return (
    <Badge
      variant="outline"
      className={cn(
        "status-pill h-auto",
        tone === "success" && "status-success",
        tone === "warning" && "status-warning",
        tone === "danger" && "status-danger",
        tone === "info" && "border-sky-200! bg-sky-50! text-sky-700!",
        tone === "neutral" && "status-neutral",
        className,
      )}
    >
      {status || "—"}
    </Badge>
  );
}
