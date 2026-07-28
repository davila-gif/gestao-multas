import { NextResponse } from "next/server";

import { createSessionToken, sessionCookie } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";
import { getUserByEmail } from "@/lib/db/users";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const identifier = typeof body?.identifier === "string" ? body.identifier.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!identifier || !password || identifier.length > 254 || password.length > 256) {
    return NextResponse.json({ message: "E-mail ou senha inválidos." }, { status: 401 });
  }

  const user = getUserByEmail(identifier);
  const validPassword = user ? verifyPassword(password, user.passwordHash) : false;

  if (!user || !user.isActive || !validPassword) {
    return NextResponse.json({ message: "E-mail ou senha inválidos." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie.name, createSessionToken({ id: user.id, email: user.email, role: user.role }), sessionCookie.options);

  return response;
}
