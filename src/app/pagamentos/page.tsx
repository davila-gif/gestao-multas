import { PaymentsPanel } from "@/features/payments/components/payments-panel";
import { requireSession } from "@/lib/auth/session";
import { listFinesForUser } from "@/lib/db/fines";
import { listPaymentsForUser } from "@/lib/db/payments";
export default async function PaymentsPage() { const session = await requireSession(); return <PaymentsPanel payments={listPaymentsForUser(session.id)} pending={listFinesForUser(session.id, "pending")} />; }
