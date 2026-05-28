import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { optionalFile, saveUpload } from "@/lib/upload";
import { SpeciesKind } from "@prisma/client";

export async function GET(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind");
  const species = await prisma.species.findMany({
    where: kind === "BIRD" || kind === "ANIMAL" ? { kind: kind as SpeciesKind } : undefined,
    orderBy: { name: "asc" },
    include: {
      _count: { select: { observations: true, comments: true } },
    },
  });
  return NextResponse.json(species);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const name = String(formData.get("name") ?? "").trim();
    const kind = String(formData.get("kind") ?? "BIRD") as SpeciesKind;
    const description = String(formData.get("description") ?? "").trim();
    const wikiUrl = String(formData.get("wikiUrl") ?? "").trim() || null;

    if (!name || !description) {
      return NextResponse.json({ error: "Укажите название и описание" }, { status: 400 });
    }

    let photoUrl: string | null = null;
    const photo = optionalFile(formData, "photo");
    if (photo) photoUrl = await saveUpload(photo);

    const species = await prisma.species.create({
      data: { name, kind, description, wikiUrl, photoUrl },
    });
    return NextResponse.json(species, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Ошибка создания";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
