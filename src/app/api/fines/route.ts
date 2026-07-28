import { NextResponse } from "next/server";
import { listFinesForUser } from "@/lib/db/fines";
import { getSession } from "@/lib/auth/session";
import type { FineFilter } from "@/types/fine";
const valid = new Set<FineFilter>(["all", "week", "month", "pending", "paid"]);
export async function GET(request: Request) { const session = await getSession(); if (!session) return NextResponse.json({ message: "Acesso não autorizado." }, { status: 401 }); const params = new URL(request.url).searchParams; const selected = params.get("filter") as FineFilter; const filter = valid.has(selected) ? selected : "all"; return NextResponse.json({ fines: listFinesForUser(session.id, filter, (params.get("search") ?? "").trim().slice(0, 100)) }); }
