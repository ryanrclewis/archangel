import { NextResponse } from "next/server";

const PERMITTED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

function listPublicImageFilenames(
  readdirSync: typeof import("fs").readdirSync,
  extname: typeof import("path").extname,
  publicDirectoryPath: string,
): string[] {
  return readdirSync(publicDirectoryPath).filter((entryName) =>
    PERMITTED_IMAGE_EXTENSIONS.includes(extname(entryName).toLowerCase()),
  );
}

export async function GET() {
  const { readdirSync } = await import("fs");
  const { join, extname } = await import("path");
  const publicDirectoryPath = join(process.cwd(), "public");
  const imageFilenames = listPublicImageFilenames(readdirSync, extname, publicDirectoryPath);
  return NextResponse.json({ imageFilenames });
}

export async function POST(request: Request) {
  const { writeFileSync, readdirSync } = await import("fs");
  const { join, extname } = await import("path");

  const submittedFormData = await request.formData();
  const uploadedFile = submittedFormData.get("file") as File | null;
  if (!uploadedFile) {
    return NextResponse.json({ errorMessage: "No image file provided." }, { status: 400 });
  }

  const fileExtension = extname(uploadedFile.name).toLowerCase();
  if (!PERMITTED_IMAGE_EXTENSIONS.includes(fileExtension)) {
    return NextResponse.json(
      { errorMessage: "Unsupported image file extension." },
      { status: 400 },
    );
  }

  const fileBuffer = Buffer.from(await uploadedFile.arrayBuffer());
  const sanitizedFilename = uploadedFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const publicDirectoryPath = join(process.cwd(), "public");
  writeFileSync(join(publicDirectoryPath, sanitizedFilename), fileBuffer);

  const imageFilenames = listPublicImageFilenames(readdirSync, extname, publicDirectoryPath);
  return NextResponse.json({
    succeeded: true,
    filename: sanitizedFilename,
    imageFilenames,
  });
}
