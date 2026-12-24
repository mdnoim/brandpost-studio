import type { Metadata } from "next";
import { Setup } from "@/components/setup";

export const metadata: Metadata = { title: "Brand setup" };
export default function Page() {
  return <Setup />;
}
