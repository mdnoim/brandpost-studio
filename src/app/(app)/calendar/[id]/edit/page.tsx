import type { Metadata } from "next";
import { Editor } from "@/components/editors/editor";

export const metadata: Metadata = { title: "Editor" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Editor id={(await params).id} />;
}
