import { NextResponse } from "next/server";
import { guardAdmin } from "@/app/lib/adminGuard";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

function detectImageExtension(buf: Buffer): string | null {
  // JPEG: FF D8 FF
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return ".jpg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return ".png";
  }
  // WEBP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return ".webp";
  }
  // AVIF: ....ftypavif or ....ftypavis
  if (
    buf.length >= 12 &&
    buf.subarray(4, 8).toString("ascii") === "ftyp" &&
    (buf.subarray(8, 12).toString("ascii") === "avif" ||
      buf.subarray(8, 12).toString("ascii") === "avis")
  ) {
    return ".avif";
  }
  return null;
}

async function listPublicImages(): Promise<string[]> {
  const { existsSync, readdirSync } = await import("fs");
  const { join, extname } = await import("path");
  const publicDir = join(process.cwd(), "public");

  const rootImages = readdirSync(publicDir).filter((f) =>
    IMAGE_EXTENSIONS.has(extname(f).toLowerCase()),
  );

  const uploadsDir = join(publicDir, "uploads");
  const uploadedImages = existsSync(uploadsDir)
    ? readdirSync(uploadsDir)
        .filter((f) => IMAGE_EXTENSIONS.has(extname(f).toLowerCase()))
        .map((f) => `uploads/${f}`)
    : [];

  return [...rootImages, ...uploadedImages];
}

export async function POST(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { mkdirSync, writeFileSync } = await import("fs");
  const { join } = await import("path");

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image must be non-empty and at most 5 MB" },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedExt = detectImageExtension(buffer);
  if (!detectedExt) {
    return NextResponse.json(
      { error: "Unsupported or invalid image file contents" },
      { status: 400 },
    );
  }

  const publicDir = join(process.cwd(), "public");
  const uploadsDir = join(publicDir, "uploads");
  mkdirSync(uploadsDir, { recursive: true });

  const safeName = `${crypto.randomUUID()}${detectedExt}`;
  const filename = `uploads/${safeName}`;
  writeFileSync(join(publicDir, filename), buffer, { flag: "wx" });

  const images = await listPublicImages();
  return NextResponse.json({ ok: true, filename, images });
}

export async function GET(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const images = await listPublicImages();
  return NextResponse.json({ images });
}
