import type { Metadata } from "next";
import { ExportView } from "@/components/export-view";

export const metadata: Metadata = { title: "Export" };
export default function Page() {
  return <ExportView />;
}
