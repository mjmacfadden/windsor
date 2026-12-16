// Local development only: serves handwriting images saved to .handwriting-dev
// when Vercel Blob isn't connected (see lib/handwriting-store.ts).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { LOCAL_DIR } from "@/lib/handwriting-store";

export async function GET(_req: Request, { params }: RouteContext<"/dev-handwriting/[name]">) {
  const { name } = await params;
  if (process.env.NODE_ENV === "production" || !/^[\w-]+\.png$/.test(name)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const bytes = await readFile(path.join(LOCAL_DIR, name));
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/png" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
