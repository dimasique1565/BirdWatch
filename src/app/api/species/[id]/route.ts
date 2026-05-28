import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const species = await prisma.species.findUnique({
    where: { id },
    include: {
      comments: { orderBy: { createdAt: "desc" } },
      observations: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
  if (!species) {
    return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  }
  return NextResponse.json(species);
}

export async function DELETE(request: NextRequest, { params }: Params) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: "Требуются права администратора" }, { status: 403 });
  }
  const { id } = await params;
  await prisma.species.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
