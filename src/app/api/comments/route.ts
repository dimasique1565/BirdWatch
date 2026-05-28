import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

export async function GET(request: NextRequest) {
  const speciesId = request.nextUrl.searchParams.get("speciesId");
  const observationId = request.nextUrl.searchParams.get("observationId");

  const comments = await prisma.comment.findMany({
    where: {
      ...(speciesId ? { speciesId } : {}),
      ...(observationId ? { observationId } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(comments);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nickname = String(body.nickname ?? "").trim();
    const text = String(body.text ?? "").trim();
    const speciesId = body.speciesId ? String(body.speciesId) : null;
    const observationId = body.observationId ? String(body.observationId) : null;

    if (!nickname || !text) {
      return NextResponse.json({ error: "Укажите никнейм и текст" }, { status: 400 });
    }
    if (!speciesId && !observationId) {
      return NextResponse.json({ error: "Не указана цель комментария" }, { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: { nickname, text, speciesId, observationId },
    });
    return NextResponse.json(comment, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Ошибка";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: "Требуются права администратора" }, { status: 403 });
  }
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Не указан id" }, { status: 400 });
  }
  await prisma.comment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
