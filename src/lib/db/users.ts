import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";

import { hashPassword } from "@/lib/auth/password";
import type { User, UserRole } from "@/types/user";

type DatabaseUser = Omit<User, "isActive"> & { isActive: number; passwordHash: string };
type CreateUserInput = { email: string; name: string; password: string; role: UserRole };

let database: DatabaseSync | undefined;

function mapUser(user: DatabaseUser): User {
  const { passwordHash: _passwordHash, isActive, ...safeUser } = user;
  return { ...safeUser, isActive: Boolean(isActive) };
}

function seedInitialAdmin(currentDatabase: DatabaseSync) {
  if (currentDatabase.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get()) return;

  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Configure INITIAL_ADMIN_EMAIL e INITIAL_ADMIN_PASSWORD antes de iniciar o sistema.");

  currentDatabase.prepare(`INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')`)
    .run("Administrador", email, hashPassword(password));
}

export function getDatabase() {
  if (database) return database;

  const databasePath = process.env.DATABASE_PATH || join(process.cwd(), "data", "multas.db");
  mkdirSync(dirname(databasePath), { recursive: true });
  database = new DatabaseSync(databasePath);
  database.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'employee')),
      is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0, 1)),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS users_email_index ON users(email);
  `);
  seedInitialAdmin(database);
  return database;
}

export function getUserByEmail(email: string): (User & { passwordHash: string }) | null {
  const user = getDatabase().prepare(`SELECT id, name, email, password_hash AS passwordHash, role, is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt FROM users WHERE email = ? LIMIT 1`).get(email) as DatabaseUser | undefined;
  return user ? { ...mapUser(user), passwordHash: user.passwordHash } : null;
}

export function getUserById(id: number): User | null {
  const user = getDatabase().prepare(`SELECT id, name, email, password_hash AS passwordHash, role, is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt FROM users WHERE id = ? LIMIT 1`).get(id) as DatabaseUser | undefined;
  return user ? mapUser(user) : null;
}

export function listUsers(): User[] {
  const users = getDatabase().prepare(`SELECT id, name, email, password_hash AS passwordHash, role, is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt FROM users ORDER BY name`).all() as DatabaseUser[];
  return users.map(mapUser);
}

export function createUser(input: CreateUserInput): User {
  const databaseInstance = getDatabase();
  const result = databaseInstance.prepare(`INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`)
    .run(input.name.trim(), input.email.trim().toLowerCase(), hashPassword(input.password), input.role);
  const user = databaseInstance.prepare(`SELECT id, name, email, password_hash AS passwordHash, role, is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt FROM users WHERE id = ?`).get(Number(result.lastInsertRowid)) as DatabaseUser;
  return mapUser(user);
}

export function setUserActiveStatus(id: number, isActive: boolean): User | null {
  const databaseInstance = getDatabase();
  databaseInstance.prepare(`UPDATE users SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(isActive ? 1 : 0, id);
  const user = databaseInstance.prepare(`SELECT id, name, email, password_hash AS passwordHash, role, is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt FROM users WHERE id = ?`).get(id) as DatabaseUser | undefined;
  return user ? mapUser(user) : null;
}
