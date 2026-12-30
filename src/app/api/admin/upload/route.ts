import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { AdminAuthService } from "@/services/adminAuth.service";

export async function POST(req: NextRequest) {
  try {
    await AdminAuthService.requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier sélectionné." },
        { status: 400 }
      );
    }

    const imageTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/svg+xml",
    ];
    const videoTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "video/ogg",
    ];

    const isImage = imageTypes.includes(file.type);
    const isVideo = videoTypes.includes(file.type);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        {
          error:
            "Format non supporté. Utilisez JPG, PNG, WEBP pour les photos ou MP4, MOV, WEBM pour les vidéos.",
        },
        { status: 400 }
      );
    }

    const maxBytes = isVideo ? 120 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: isVideo
            ? "Vidéo trop volumineuse (max 120 Mo)."
            : "Image trop lourde (max 10 Mo).",
        },
        { status: 400 }
      );
    }

    const ext =
      file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
      (isVideo ? "mp4" : "jpg");
    const prefix = isVideo ? "vid" : "img";
    const filename = `${prefix}_${Date.now()}_${crypto
      .randomBytes(4)
      .toString("hex")}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // En environnement Serverless (Vercel / Netlify) où le disque est en lecture seule,
    // on encode les images en Data URL stockée directement en base PostgreSQL.
    if (process.env.VERCEL || process.env.NETLIFY) {
      if (isVideo && file.size > 4 * 1024 * 1024) {
        return NextResponse.json(
          {
            error:
              "En hébergement Serverless, collez un lien vidéo (YouTube/Drive/MP4) ou utilisez une vidéo < 4 Mo.",
          },
          { status: 400 }
        );
      }
      const base64Url = `data:${file.type};base64,${buffer.toString("base64")}`;
      return NextResponse.json({
        url: base64Url,
        filename,
        mediaType: isVideo ? "VIDEO" : "IMAGE",
      });
    }

    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, filename), buffer);

      return NextResponse.json({
        url: `/uploads/${filename}`,
        filename,
        mediaType: isVideo ? "VIDEO" : "IMAGE",
      });
    } catch {
      const base64Url = `data:${file.type};base64,${buffer.toString("base64")}`;
      return NextResponse.json({
        url: base64Url,
        filename,
        mediaType: isVideo ? "VIDEO" : "IMAGE",
      });
    }
  } catch (err) {
    console.error("[POST /api/admin/upload]", err);
    return NextResponse.json(
      { error: "Erreur lors du téléversement du média." },
      { status: 500 }
    );
  }
}
