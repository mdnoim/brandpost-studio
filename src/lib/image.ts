/** Opens a photo or picture the user picked, or says plainly why it can't. */
export async function openImage(file: Blob): Promise<ImageBitmap> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Use a JPG, PNG or WebP image.");
  if (file.size > 15_000_000) throw new Error("That image is over 15 MB. Try a smaller one.");
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("That image couldn’t be opened. Try another file.");
  }
}

/** Crops an uploaded photo to a centred square and shrinks it, all inside the browser. */
export async function prepareHeadshot(file: File): Promise<string> {
  const bmp = await openImage(file);
  const side = Math.min(bmp.width, bmp.height);
  const out = Math.min(900, side);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = out;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, out, out);
  // Portrait photos: keep the crop near the top, where the face is.
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) * 0.2, side, side, 0, 0, out, out);
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.88);
}

/** Shrinks a photo for use inside designs. It keeps its shape and stays in this browser. */
export async function preparePhoto(file: File): Promise<string> {
  const bmp = await openImage(file);
  const k = Math.min(1, 1350 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.84);
}
