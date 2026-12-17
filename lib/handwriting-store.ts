// Where handwritten-note images live.
// - On Vercel: Vercel Blob. Connecting the Blob store to the project adds
//   BLOB_STORE_ID; Vercel then vouches for the site automatically (OIDC), so no
//   long-lived token is stored. A BLOB_READ_WRITE_TOKEN works too.
// - On your computer without that token: the .handwriting-dev folder, served by
//   app/dev-handwriting/[name]/route.ts. Nothing is uploaded anywhere.
import "server-only";
import { put, del } from "@vercel/blob";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";

export const HANDWRITING_WIDTH = 1000; // the saved image is the card's back: 1000 × 1400 (5 × 7)
export const HANDWRITING_HEIGHT = 1400;
export const HANDWRITING_MAX_BYTES = 3 * 1024 * 1024;

export const LOCAL_DIR = path.join(process.cwd(), ".handwriting-dev");
const blobConfigured = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

// Checks that the bytes are a PNG of exactly the card's size, so nothing else can
// be stored through this (PNG header: 8-byte signature, then width/height at 16–24).
export function checkHandwritingPng(bytes: Buffer): void {
  const signature = "89504e470d0a1a0a";
  if (bytes.length > HANDWRITING_MAX_BYTES) throw new Error("That handwriting image is too large.");
  if (bytes.length < 24 || bytes.subarray(0, 8).toString("hex") !== signature) throw new Error("That isn't a PNG image.");
  if (bytes.readUInt32BE(16) !== HANDWRITING_WIDTH || bytes.readUInt32BE(20) !== HANDWRITING_HEIGHT) {
    throw new Error("The handwriting image is the wrong size.");
  }
}

// Stores the image under the card's id and returns the address to show it from.
export async function storeHandwriting(cardId: string, bytes: Buffer): Promise<string> {
  const name = `${cardId}-${Date.now().toString(36)}.png`; // a new name for every version of a card's note
  if (blobConfigured()) {
    const blob = await put(`handwriting/${name}`, bytes, {
      access: "public",
      contentType: "image/png",
      addRandomSuffix: true, // the address can't be guessed from the card id
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return blob.url;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Handwriting storage isn't set up yet (connect a Blob store to the project).");
  }
  await mkdir(LOCAL_DIR, { recursive: true });
  await writeFile(path.join(LOCAL_DIR, name), bytes);
  return `/dev-handwriting/${name}`;
}

// Removes a stored image. Failing to remove one shouldn't stop deleting the card.
export async function removeHandwriting(url: string): Promise<void> {
  try {
    if (url.startsWith("/dev-handwriting/")) {
      await unlink(path.join(LOCAL_DIR, path.basename(url)));
    } else if (blobConfigured()) {
      await del(url);
    }
  } catch (e) {
    console.error("Couldn't remove handwriting image", url, e);
  }
}
