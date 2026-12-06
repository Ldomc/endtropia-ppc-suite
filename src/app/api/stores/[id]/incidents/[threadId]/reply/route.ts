import { NextResponse, type NextRequest } from "next/server";
import { replyToStoreThread } from "@/lib/incidents/incidentService";
import { authorizeIncidentRequest } from "@/lib/incidents/routeGuard";
import {
  validateReplyFileMeta,
  type ReplyAttachmentFile,
} from "@/lib/incidents/replyFiles";
import { replyThreadSchema } from "@/lib/incidents/types";

interface RouteContext {
  params: Promise<{ id: string; threadId: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: storeId, threadId } = await context.params;
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  const isMultipart = contentType.includes("multipart/form-data");

  const auth = await authorizeIncidentRequest(request, storeId, ["owner", "admin"], true, !isMultipart);
  if (!auth.ok) return auth.response;

  let rawBody: unknown = null;
  let files: ReplyAttachmentFile[] = [];

  if (isMultipart) {
    const form = await request.formData().catch(() => null);
    if (!form) {
      return NextResponse.json({ error: "Formulario multipart inválido." }, { status: 400 });
    }
    const rawRecipient = form.get("recipient_type");
    rawBody = {
      body: typeof form.get("body") === "string" ? form.get("body") : "",
      recipient_type: typeof rawRecipient === "string" && rawRecipient ? rawRecipient : undefined,
    };
    const uploaded = form
      .getAll("files")
      .filter((item): item is File => item instanceof File && item.size > 0);
    const metaCheck = validateReplyFileMeta(
      uploaded.map((f) => ({ name: f.name, type: f.type, size: f.size }))
    );
    if (!metaCheck.ok) {
      return NextResponse.json({ error: metaCheck.error }, { status: 400 });
    }
    files = await Promise.all(
      uploaded.map(async (f) => ({
        name: f.name.replace(/["\r\n/\\]/g, "_").slice(0, 120) || "adjunto",
        type: f.type.split(";")[0]?.trim().toLowerCase() || "application/octet-stream",
        buffer: await f.arrayBuffer(),
      }))
    );
  } else {
    rawBody = await request.json().catch(() => null);
  }

  const parsed = replyThreadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Respuesta inválida." },
      { status: 400 }
    );
  }

  try {
    const result = await replyToStoreThread({
      storeId,
      threadId,
      body: parsed.data.body,
      recipientType: parsed.data.recipient_type,
      senderName: auth.actorName,
      files: files.length > 0 ? files : undefined,
    });
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo enviar la respuesta." },
      { status: 500 }
    );
  }
}
