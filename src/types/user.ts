export type UserRole = "admin" | "employee";

export type User = {
  createdAt: string;
  email: string;
  id: number;
  isActive: boolean;
  name: string;
  role: UserRole;
  updatedAt: string;
};
