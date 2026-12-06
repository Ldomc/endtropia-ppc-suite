// Endtropia Hub — Pure Reply Attachment Validation Helpers (M07)

export const MAX_REPLY_FILES = 3;
export const MAX_REPLY_FILE_BYTES = 3 * 1024 * 1024; // 3 MiB (límite BackMarket SAV /msg)
export const ALLOWED_REPLY_FILE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export interface ReplyAttachmentFile {
  name: string;
  type: string;
  buffer: ArrayBuffer;
}

export function validateReplyFileMeta(
  files: Array<{ name: string; type: string; size: number }>
): { ok: true } | { ok: false; error: string } {
  if (files.length > MAX_REPLY_FILES) {
    return { ok: false, error: `Máximo ${MAX_REPLY_FILES} adjuntos por respuesta.` };
  }
  for (const f of files) {
    const mime = f.type.split(";")[0]?.trim().toLowerCase() ?? "";
    if (!ALLOWED_REPLY_FILE_MIMES.has(mime)) {
      return { ok: false, error: `Formato no permitido en ${f.name} (solo JPG, PNG, WEBP o PDF).` };
    }
    if (!Number.isFinite(f.size) || f.size <= 0 || f.size > MAX_REPLY_FILE_BYTES) {
      return { ok: false, error: `${f.name} supera el límite de 3 MB por adjunto.` };
    }
  }
  return { ok: true };
}
