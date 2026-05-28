import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const observation = await prisma.observation.findUnique({
    where: { id },
    include: {
      species: true,
      comments: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!observation) {
    return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  }
  return NextResponse.json(observation);
}

export async function DELETE(request: NextRequest, { params }: Params) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: "Требуются права администратора" }, { status: 403 });
  }
  const { id } = await params;
  await prisma.observation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
