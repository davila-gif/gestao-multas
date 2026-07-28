import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type { UserRole } from "@/types/user";
import { getUserById } from "@/lib/db/users";

const SESSION_COOKIE = "multas_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 8;

export type SessionUser = {
  email: string;
  id: number;
  role: UserRole;
};

type SessionPayload = SessionUser & {
  expiresAt: number;
};

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("SESSION_SECRET não foi configurado.");
  }

  return secret;
}

function sign(value: string) {
  return createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}

export function createSessionToken(user: SessionUser) {
  const payload: SessionPayload = {
    ...user,
    expiresAt: Date.now() + SESSION_DURATION_SECONDS * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");

  return `${encodedPayload}.${sign(encodedPayload)}`;
}

export function readSessionToken(token?: string): SessionUser | null {
  if (!token) {
    return null;
  }

  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = sign(encodedPayload);
  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (receivedBuffer.length !== expectedBuffer.length || !timingSafeEqual(receivedBuffer, expectedBuffer)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as SessionPayload;

    if ((payload.role !== "admin" && payload.role !== "employee") || !payload.id || !payload.email || payload.expiresAt <= Date.now()) {
      return null;
    }

    return { id: payload.id, email: payload.email, role: payload.role };
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  const session = readSessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  if (!session) return null;

  const user = getUserById(session.id);
  if (!user || !user.isActive || user.email !== session.email || user.role !== session.role) return null;

  return session;
}

export async function requireSession() {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  return session;
}

export const sessionCookie = {
  maxAge: SESSION_DURATION_SECONDS,
  name: SESSION_COOKIE,
  options: {
    httpOnly: true,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  },
};
