import { ErpTheme } from "@/components/erp/shell";

export default function ErpLayout({ children }: { children: React.ReactNode }) {
  return <ErpTheme>{children}</ErpTheme>;
}
