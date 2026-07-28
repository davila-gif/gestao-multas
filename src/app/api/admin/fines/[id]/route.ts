import { NextResponse } from "next/server";
import { updateFine } from "@/lib/db/fines";
import { getSession } from "@/lib/auth/session";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Context) { if ((await getSession())?.role !== "admin") return NextResponse.json({ message: "Acesso não autorizado." }, { status: 403 }); const id = Number((await params).id); const body = await request.json().catch(() => null) as Record<string, unknown> | null; const status = body?.status; if (!Number.isInteger(id) || id < 1 || (status !== "pending" && status !== "paid" && status !== "under_review")) return NextResponse.json({ message: "Dados inválidos." }, { status: 400 }); const fine = updateFine(id, { status }); return fine ? NextResponse.json({ fine }) : NextResponse.json({ message: "Multa não encontrada." }, { status: 404 }); }
