import type { Metadata } from "next";
import { BrandView } from "@/components/brand-view";

export const metadata: Metadata = { title: "Brand" };
export default function Page() {
  return <BrandView />;
}
