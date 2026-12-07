import { coaches as seededCoaches, getCoachByEmail, removeCoachByEmail } from "@/models/coaches";

export type UserRole = "user" | "coach" | "admin";

export type AppUser = {
  name: string;
  email: string;
  role: UserRole;
};

export type StoredUser = AppUser & { password: string };

export type AdminUserInput = { name: string; email: string; password: string; role: UserRole };

const SESSION_KEY = "raga.session.v1";
const USERS_KEY = "raga.users.v1";

function readRegisteredUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(USERS_KEY) ?? "[]") as StoredUser[];
  } catch {
    return [];
  }
}

export function findUser(email: string, password: string, selectedRole?: UserRole): AppUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === "admin@gmail.com" && password === "password") {
    return { name: "Admin Raga", email: normalizedEmail, role: "admin" };
  }
  if (normalizedEmail === "user@gmail.com" && password === "password") {
    if (selectedRole && selectedRole !== "user") return null;
    return { name: "Demo User", email: normalizedEmail, role: "user" };
  }
  const seededCoach = getCoachByEmail(normalizedEmail);
  if (seededCoach && password === "password") {
    if (selectedRole && selectedRole !== "coach") return null;
    return { name: seededCoach.name, email: normalizedEmail, role: "coach" };
  }
  const user = readRegisteredUsers().find((item) => item.email === normalizedEmail && item.password === password);
  if (user) {
    if (selectedRole && user.role !== selectedRole) return null;
    return { name: user.name, email: user.email, role: user.role };
  }
  return null;
}

export function registerUser(name: string, email: string, password: string, role: "user" | "coach" = "user"): AppUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  if (["admin@gmail.com", "user@gmail.com", ...seededCoaches.map((coach) => coach.accountEmail)].includes(normalizedEmail) || readRegisteredUsers().some((user) => user.email === normalizedEmail)) return null;
  const user: StoredUser = { name: name.trim(), email: normalizedEmail, password, role };
  window.localStorage.setItem(USERS_KEY, JSON.stringify([...readRegisteredUsers(), user]));
  return { name: user.name, email: user.email, role: user.role };
}

export function createUserByAdmin(input: AdminUserInput): AppUser | null {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (["admin@gmail.com", "user@gmail.com", ...seededCoaches.map((coach) => coach.accountEmail)].includes(normalizedEmail) || readRegisteredUsers().some((user) => user.email === normalizedEmail)) return null;
  const user: StoredUser = { name: input.name.trim(), email: normalizedEmail, password: input.password, role: input.role };
  window.localStorage.setItem(USERS_KEY, JSON.stringify([...readRegisteredUsers(), user]));
  return { name: user.name, email: user.email, role: user.role };
}

export function readSession(): AppUser | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(window.localStorage.getItem(SESSION_KEY) ?? "null") as AppUser | null;
  } catch {
    return null;
  }
}

export function writeSession(user: AppUser | null) {
  if (user) window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else window.localStorage.removeItem(SESSION_KEY);
}

export function readRegisteredUsersForAdmin(): StoredUser[] {
  return readRegisteredUsers();
}

export function removeRegisteredUser(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const nextUsers = readRegisteredUsers().filter((user) => user.email !== email.trim().toLowerCase());
  window.localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
  removeCoachByEmail(normalizedEmail);
}