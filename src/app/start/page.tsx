import type { Metadata } from "next";
import { ProfilePicker } from "@/components/profile-picker";

export const metadata: Metadata = { title: "Choose a profile" };
export default function Page() {
  return <ProfilePicker />;
}
