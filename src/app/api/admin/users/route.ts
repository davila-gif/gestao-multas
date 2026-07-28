import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { createUser, listUsers } from "@/lib/db/users";
import type { UserRole } from "@/types/user";

function unauthorized() { return NextResponse.json({ message: "Acesso não autorizado." }, { status: 403 }); }

export async function GET() {
  if ((await getSession())?.role !== "admin") return unauthorized();
  return NextResponse.json({ users: listUsers() });
}

export async function POST(request: Request) {
  if ((await getSession())?.role !== "admin") return unauthorized();

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const role: UserRole = body?.role === "admin" ? "admin" : "employee";
  if (!name || name.length > 120 || !email || email.length > 254 || password.length < 8 || password.length > 256) return NextResponse.json({ message: "Dados do usuário inválidos." }, { status: 400 });

  try {
    return NextResponse.json({ user: createUser({ name, email, password, role }) }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Não foi possível criar o usuário. Verifique se o e-mail já existe." }, { status: 409 });
  }
}
