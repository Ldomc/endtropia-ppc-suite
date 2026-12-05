import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { downloadIncidentAttachment } from "@/lib/incidents/incidentChannels";
import { authorizeIncidentRequest } from "@/lib/incidents/routeGuard";

interface RouteContext {
  params: Promise<{ id: string; threadId: string; attachmentId: string }>;
}

const uuidSchema = z.string().uuid();
const attachmentIdSchema = z.string().trim().min(1).max(160);

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId, threadId, attachmentId } = await context.params;
  const auth = await authorizeIncidentRequest(request, storeId, ["owner", "admin", "viewer"], false);
  if (!auth.ok) return auth.response;

  if (!uuidSchema.safeParse(threadId).success || !attachmentIdSchema.safeParse(attachmentId).success) {
    return NextResponse.json({ error: "Identificador de adjunto inválido." }, { status: 400 });
  }

  try {
    const file = await downloadIncidentAttachment({ storeId, threadId, attachmentId });
    if (!file) {
      return NextResponse.json({ error: "Adjunto no encontrado." }, { status: 404 });
    }
    return new NextResponse(file.buffer, {
      status: 200,
      headers: {
        "Content-Type": file.contentType,
        "Content-Disposition": file.contentDisposition || `attachment; filename="${file.fileName}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error descargando adjunto." },
      { status: 500 }
    );
  }
}
