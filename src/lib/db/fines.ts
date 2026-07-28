import { getDatabase } from "@/lib/db/users";
import type { Fine, FineFilter, FineSummary } from "@/types/fine";

export type AdminFine = Fine & { userEmail: string; userName: string };
export type FineInput = { amountCents: number; description: string | null; driverName: string | null; dueDate: string | null; occurredAt: string; paymentQrPayload: string | null; plate: string | null; reason: string; status: Fine["status"]; userId: number };

function ensureSchema() { const database = getDatabase(); database.exec(`CREATE TABLE IF NOT EXISTS fines (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT, occurred_at TEXT NOT NULL, reason TEXT NOT NULL, description TEXT, amount_cents INTEGER NOT NULL CHECK(amount_cents >= 0), status TEXT NOT NULL CHECK(status IN ('pending','paid','under_review')), due_date TEXT, payment_qr_payload TEXT, plate TEXT, driver_name TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP); CREATE INDEX IF NOT EXISTS fines_user_index ON fines(user_id); CREATE INDEX IF NOT EXISTS fines_status_index ON fines(status);`); const fields = database.prepare("PRAGMA table_info(fines)").all() as { name: string }[]; if (!fields.some((column) => column.name === "payment_qr_payload")) database.exec("ALTER TABLE fines ADD COLUMN payment_qr_payload TEXT"); if (!fields.some((column) => column.name === "plate")) database.exec("ALTER TABLE fines ADD COLUMN plate TEXT"); if (!fields.some((column) => column.name === "driver_name")) database.exec("ALTER TABLE fines ADD COLUMN driver_name TEXT"); }
const columns = `id, user_id AS userId, occurred_at AS occurredAt, reason, description, amount_cents AS amountCents, status, due_date AS dueDate, payment_qr_payload AS paymentQrPayload, plate, driver_name AS driverName, created_at AS createdAt, updated_at AS updatedAt`;

export function listFinesForUser(userId: number, filter: FineFilter = "all", search = ""): Fine[] {
  ensureSchema(); const where = ["user_id = ?"]; const parameters: (number | string)[] = [userId];
  if (filter === "week") where.push("date(occurred_at) >= date('now', '-6 days')");
  if (filter === "month") where.push("strftime('%Y-%m', occurred_at) = strftime('%Y-%m', 'now')");
  if (filter === "pending") where.push("status = 'pending' AND (due_date IS NULL OR date(due_date) >= date('now'))"); if (filter === "paid") where.push("status = 'paid'"); if (filter === "overdue") where.push("status = 'pending' AND due_date IS NOT NULL AND date(due_date) < date('now')"); if (filter === "appeal") where.push("status = 'under_review'");
  if (search) { where.push("(reason LIKE ? OR COALESCE(description, '') LIKE ? OR COALESCE(plate, '') LIKE ? OR COALESCE(driver_name, '') LIKE ? OR CAST(id AS TEXT) LIKE ?)"); const term = `%${search}%`; parameters.push(term, term, term, term, term); }
  return getDatabase().prepare(`SELECT ${columns} FROM fines WHERE ${where.join(" AND ")} ORDER BY date(occurred_at) DESC, id DESC`).all(...parameters) as Fine[];
}

export function getFineSummary(userId: number): FineSummary {
  ensureSchema(); const result = getDatabase().prepare(`SELECT COUNT(*) AS totalCount, SUM(CASE WHEN date(occurred_at) >= date('now', '-6 days') THEN 1 ELSE 0 END) AS weekCount, SUM(CASE WHEN strftime('%Y-%m', occurred_at) = strftime('%Y-%m', 'now') THEN 1 ELSE 0 END) AS monthCount, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingCount, SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paidCount, COALESCE(SUM(CASE WHEN status = 'pending' THEN amount_cents ELSE 0 END), 0) AS pendingAmountCents, COALESCE(SUM(CASE WHEN status = 'paid' THEN amount_cents ELSE 0 END), 0) AS paidAmountCents FROM fines WHERE user_id = ?`).get(userId) as FineSummary;
  return Object.fromEntries(Object.entries(result).map(([key, value]) => [key, Number(value)])) as FineSummary;
}

export function getFineByIdForUser(id: number, userId: number): Fine | null {
  ensureSchema();
  const fine = getDatabase().prepare(`SELECT ${columns} FROM fines WHERE id = ? AND user_id = ? LIMIT 1`).get(id, userId) as Fine | undefined;
  return fine ?? null;
}

export function listAllFines(): AdminFine[] { ensureSchema(); return getDatabase().prepare(`SELECT fines.id AS id, fines.user_id AS userId, fines.occurred_at AS occurredAt, fines.reason AS reason, fines.description AS description, fines.amount_cents AS amountCents, fines.status AS status, fines.due_date AS dueDate, fines.payment_qr_payload AS paymentQrPayload, fines.created_at AS createdAt, fines.updated_at AS updatedAt, users.name AS userName, users.email AS userEmail FROM fines JOIN users ON users.id = fines.user_id ORDER BY date(fines.occurred_at) DESC, fines.id DESC`).all() as AdminFine[]; }

export function createFine(input: FineInput): Fine { ensureSchema(); const database = getDatabase(); const result = database.prepare(`INSERT INTO fines (user_id, occurred_at, reason, description, amount_cents, status, due_date, payment_qr_payload, plate, driver_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(input.userId, input.occurredAt, input.reason, input.description, input.amountCents, input.status, input.dueDate, input.paymentQrPayload, input.plate, input.driverName); const fine = database.prepare(`SELECT ${columns} FROM fines WHERE id = ?`).get(Number(result.lastInsertRowid)) as Fine; return fine; }

export function updateFine(id: number, input: Partial<Omit<FineInput, "userId">>): Fine | null { ensureSchema(); const current = getDatabase().prepare(`SELECT ${columns} FROM fines WHERE id = ?`).get(id) as Fine | undefined; if (!current) return null; const next = { ...current, ...input }; getDatabase().prepare(`UPDATE fines SET occurred_at = ?, reason = ?, description = ?, amount_cents = ?, status = ?, due_date = ?, payment_qr_payload = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(next.occurredAt, next.reason, next.description, next.amountCents, next.status, next.dueDate, next.paymentQrPayload, id); return getDatabase().prepare(`SELECT ${columns} FROM fines WHERE id = ?`).get(id) as Fine; }
