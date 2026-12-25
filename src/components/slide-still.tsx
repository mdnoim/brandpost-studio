"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { useDelayRender } from "remotion";
import { SlideDesign } from "./slide-design";

/** A design for download. The picture is only taken once its photos are there. */
export function SlideStill(props: ComponentProps<typeof SlideDesign>) {
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("photos"));
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const photos = [...(box.current?.querySelectorAll("img") ?? [])];
    void Promise.allSettled(photos.map((i) => i.decode())).then(() => continueRender(handle));
  }, [handle, continueRender]);
  return <div ref={box}><SlideDesign {...props} /></div>;
}
