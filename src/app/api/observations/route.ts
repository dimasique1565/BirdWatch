import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { optionalFile, saveUpload } from "@/lib/upload";

export async function GET(request: NextRequest) {
  const speciesId = request.nextUrl.searchParams.get("speciesId");
  const observations = await prisma.observation.findMany({
    where: speciesId ? { speciesId } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      species: { select: { id: true, name: true, kind: true } },
      _count: { select: { comments: true } },
    },
  });
  return NextResponse.json(observations);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const nickname = String(formData.get("nickname") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const latitude = parseFloat(String(formData.get("latitude") ?? ""));
    const longitude = parseFloat(String(formData.get("longitude") ?? ""));
    const speciesId = String(formData.get("speciesId") ?? "").trim() || null;

    if (!nickname) {
      return NextResponse.json({ error: "Укажите никнейм" }, { status: 400 });
    }
    if (!description) {
      return NextResponse.json({ error: "Укажите описание" }, { status: 400 });
    }
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return NextResponse.json({ error: "Укажите координаты на карте" }, { status: 400 });
    }

    let photoUrl: string | null = null;
    let audioUrl: string | null = null;
    let videoUrl: string | null = null;

    const photo = optionalFile(formData, "photo");
    const audio = optionalFile(formData, "audio");
    const video = optionalFile(formData, "video");
    if (photo) photoUrl = await saveUpload(photo);
    if (audio) audioUrl = await saveUpload(audio);
    if (video) videoUrl = await saveUpload(video);

    const observation = await prisma.observation.create({
      data: {
        nickname,
        description,
        latitude,
        longitude,
        speciesId,
        photoUrl,
        audioUrl,
        videoUrl,
      },
      include: { species: { select: { id: true, name: true, kind: true } } },
    });
    return NextResponse.json(observation, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Ошибка создания";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
