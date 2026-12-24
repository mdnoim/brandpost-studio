"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStudio } from "./store";
import type { Workspace } from "./types";

/** Holds the page until saved work has loaded, and sends people without a profile back to the picker. */
export function useWorkspace(): Workspace | null {
  const { ready, workspace } = useStudio();
  const router = useRouter();
  const target = !ready ? null : !workspace ? "/start" : !workspace.setupDone ? "/setup" : null;
  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);
  return target ? null : workspace;
}
