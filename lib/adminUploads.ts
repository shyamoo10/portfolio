"use client";

import type { SupabaseClient } from "@supabase/supabase-js";

export const IMAGE_BUCKET = "portfolio-images";
export const DOCUMENT_BUCKET = "portfolio-documents";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;
export const ALLOWED_PDF_TYPES = ["application/pdf"] as const;

export type AllowedUploadType =
  | (typeof ALLOWED_IMAGE_TYPES)[number]
  | (typeof ALLOWED_PDF_TYPES)[number];

const EXTENSIONS: Record<AllowedUploadType, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

const ALLOWED_FOLDERS = new Set(["profile", "resume", "projects"]);

/** Checks the real file bytes, not only the file name or browser type. */
export function detectFileType(bytes: Uint8Array): AllowedUploadType | "" {
  const startsWith = (sig: number[], offset = 0) =>
    sig.every((value, index) => bytes[offset + index] === value);

  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }
  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (
    startsWith([0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
    startsWith([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
  ) {
    return "image/gif";
  }
  if (
    startsWith([0x52, 0x49, 0x46, 0x46]) &&
    startsWith([0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return "image/webp";
  }
  if (startsWith([0x25, 0x50, 0x44, 0x46, 0x2d])) return "application/pdf";
  return "";
}

export type FileCheck =
  | { ok: true; type: AllowedUploadType; ext: string }
  | { ok: false; error: string };

export async function checkUploadFile(
  file: File,
  kind: "image" | "pdf",
): Promise<FileCheck> {
  const isImage = kind === "image";
  const allowed: readonly string[] = isImage
    ? ALLOWED_IMAGE_TYPES
    : ALLOWED_PDF_TYPES;
  const maxBytes = isImage ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;

  if (!allowed.includes(file.type)) {
    return {
      ok: false,
      error: isImage
        ? "Only PNG, JPG, WebP or GIF images are allowed."
        : "Only PDF files are allowed.",
    };
  }
  if (file.size === 0) return { ok: false, error: "The file is empty." };
  if (file.size > maxBytes) {
    return {
      ok: false,
      error: `File is too large. The limit is ${isImage ? "5 MB" : "10 MB"}.`,
    };
  }

  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const detected = detectFileType(head);
  if (!detected || !allowed.includes(detected) || detected !== file.type) {
    return {
      ok: false,
      error: isImage
        ? "This file is not a real PNG, JPG, WebP or GIF image."
        : "This file is not a real PDF document.",
    };
  }
  return { ok: true, type: detected, ext: EXTENSIONS[detected] };
}

/** Uploads a checked file with a random name and returns its public URL. */
export async function uploadCheckedFile(
  supabase: SupabaseClient,
  file: File,
  kind: "image" | "pdf",
  folder: string,
): Promise<{ url?: string; error?: string }> {
  const check = await checkUploadFile(file, kind);
  if (!check.ok) return { error: check.error };
  if (!ALLOWED_FOLDERS.has(folder)) return { error: "Unknown upload folder." };

  const path = `${folder}/${crypto.randomUUID()}.${check.ext}`;
  const bucket = kind === "image" ? IMAGE_BUCKET : DOCUMENT_BUCKET;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: check.type,
    });
  if (error) return { error: "Upload failed. Please try again." };

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl };
}
