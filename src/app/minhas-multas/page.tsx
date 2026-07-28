import { FinesList } from "@/features/fines/components/fines-list";
import { listFinesForUser } from "@/lib/db/fines";
import { requireSession } from "@/lib/auth/session";
import type { FineFilter } from "@/types/fine";
const valid = new Set<FineFilter>(["all", "week", "month", "pending", "paid"]);
type Props = { searchParams: Promise<{ filter?: string; search?: string; sort?: string; page?: string }> };
export default async function MyFinesPage({ searchParams }: Props) { const session = await requireSession(); const query = await searchParams; const filter = valid.has(query.filter as FineFilter) ? query.filter as FineFilter : "all"; const search = typeof query.search === "string" ? query.search.trim().slice(0, 100) : ""; const sort = ["date_desc","date_asc","value_desc","value_asc"].includes(query.sort ?? "") ? query.sort! : "date_desc"; const all = listFinesForUser(session.id, filter, search).sort((a,b) => sort === "value_asc" ? a.amountCents-b.amountCents : sort === "value_desc" ? b.amountCents-a.amountCents : sort === "date_asc" ? a.occurredAt.localeCompare(b.occurredAt) : b.occurredAt.localeCompare(a.occurredAt)); const pages = Math.max(1, Math.ceil(all.length / 10)); const page = Math.min(Math.max(Number(query.page) || 1, 1), pages); return <FinesList filter={filter} fines={all.slice((page-1)*10,page*10)} search={search} sort={sort} page={page} pages={pages} />; }
