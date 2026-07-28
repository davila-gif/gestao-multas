import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview";
import { getUserById } from "@/lib/db/users";
import { getFineSummary } from "@/lib/db/fines";
import { requireSession } from "@/lib/auth/session";

export default async function DashboardPage() {
  const session = await requireSession();
  const user = getUserById(session.id);

  if (!user) return null;

  return <DashboardOverview user={user} summary={getFineSummary(session.id)} />;
}
