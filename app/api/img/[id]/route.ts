import { q } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await q<{ mime: string; data: string }>("SELECT mime, data FROM images WHERE id=?", [Number(id)]);
  if (!rows.length) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(rows[0].data, "base64"), {
    headers: { "Content-Type": rows[0].mime, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
