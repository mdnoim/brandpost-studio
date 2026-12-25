"use client";

import { useRef, useState } from "react";
import { preparePhoto } from "@/lib/image";
import { Button } from "./ui";

/** Picks the photo a design shows. */
export function PhotoButton({ photo, fallback, onChange }: { photo: string | null; /** What is shown without one */ fallback: string; onChange: (photo: string | null) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  async function pick(f?: File) {
    if (!f) return;
    setError("");
    try {
      onChange(await preparePhoto(f));
    } catch (e) {
      setError(e instanceof Error ? e.message : "That image couldn’t be opened.");
    }
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from the user’s own browser */}
        {photo && <img src={photo} alt="The photo in this design" className="size-14 rounded-[10px] object-cover" />}
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Design photo" data-testid="design-photo" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        <Button variant="secondary" onClick={() => file.current?.click()}>{photo ? "Change photo" : "Add your photo"}</Button>
        {photo && <Button variant="link" onClick={() => onChange(null)}>Remove photo</Button>}
      </div>
      <p className="mt-2 text-sm text-quiet">{photo ? "It stays in this browser." : fallback}</p>
      {error && <p role="alert" className="mt-2 text-sm font-medium">{error}</p>}
    </div>
  );
}
