import type { Metadata } from "next";
import { DayDetail } from "@/components/editorial/day-detail";

export const metadata: Metadata = { title: "Post" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <DayDetail id={(await params).id} />;
}
