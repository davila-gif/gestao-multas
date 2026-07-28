import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { setUserActiveStatus } from "@/lib/db/users";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ message: "Acesso não autorizado." }, { status: 403 });

  const id = Number((await params).id);
  const body = await request.json().catch(() => null);
  if (!Number.isInteger(id) || id < 1 || typeof body?.isActive !== "boolean") return NextResponse.json({ message: "Dados do usuário inválidos." }, { status: 400 });
  if (id === session.id && body.isActive === false) return NextResponse.json({ message: "Não é permitido desativar a própria conta." }, { status: 400 });

  const user = setUserActiveStatus(id, body.isActive);
  return user ? NextResponse.json({ user }) : NextResponse.json({ message: "Usuário não encontrado." }, { status: 404 });
}
