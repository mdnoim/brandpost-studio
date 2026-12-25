"use client";

import { useState } from "react";
import { actions } from "@/lib/store";
import type { Workspace } from "@/lib/types";
import { Button, Confirm } from "./ui";

/** Closes a profile so the next person can start. The page then returns to the profile list by itself. */
export function LogOut({ ws, header = false }: { ws: Workspace; header?: boolean }) {
  const [open, setOpen] = useState(false);
  const [forget, setForget] = useState(false);
  const ask = () => { setForget(false); setOpen(true); };
  return (
    <>
      {header ? (
        <button type="button" onClick={ask} className="h-[46px] whitespace-nowrap rounded-full border border-hair bg-white px-4 text-[15px] font-medium text-black hover:border-black focus-visible:outline-black">Log out</button>
      ) : (
        <Button variant="secondary" onClick={ask}>Log out</Button>
      )}
      <Confirm
        open={open}
        onClose={() => setOpen(false)}
        title="Log out?"
        body={ws.sample ? "Someone else can then open a sample or set up their own brand." : `Your work stays in this browser under “${ws.brand.name}”. There’s no password, so anyone using this browser can open it.`}
        action="Log out"
        onConfirm={() => actions.logOut(forget)}
      >
        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-card border border-hair p-4 text-black">
          <input type="checkbox" checked={forget} onChange={(e) => setForget(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-black" />
          <span>
            <span className="block font-semibold">{ws.sample ? "Undo my changes to this sample" : "Delete my work from this browser"}</span>
            <span className="block text-sm text-quiet">{ws.sample ? "It goes back to how it was." : "Best on a shared computer. Export your plan first, because this can’t be undone."}</span>
          </span>
        </label>
      </Confirm>
    </>
  );
}
