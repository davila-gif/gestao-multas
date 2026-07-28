import { redirect } from "next/navigation";
import { AdminPanel } from "@/features/admin/components/admin-panel";
import { getSession } from "@/lib/auth/session";
import { listAllFines } from "@/lib/db/fines";
import { listUsers } from "@/lib/db/users";
export default async function AdminPage() { const session = await getSession(); if (session?.role !== "admin") redirect("/dashboard"); return <AdminPanel fines={listAllFines()} users={listUsers()} />; }
