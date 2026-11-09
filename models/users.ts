export type UserRole = "user" | "admin";

export type AppUser = {
  name: string;
  email: string;
  role: UserRole;
};

const SESSION_KEY = "raga.session.v1";
const USERS_KEY = "raga.users.v1";

type StoredUser = AppUser & { password: string };

function readRegisteredUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(USERS_KEY) ?? "[]") as StoredUser[];
  } catch {
    return [];
  }
}

export function findUser(email: string, password: string): AppUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === "admin@raga.id" && password === "admin123") {
    return { name: "Admin Raga", email: normalizedEmail, role: "admin" };
  }
  const user = readRegisteredUsers().find((item) => item.email === normalizedEmail && item.password === password);
  if (user) return { name: user.name, email: user.email, role: user.role };
  return null;
}

export function registerUser(name: string, email: string, password: string): AppUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === "admin@raga.id" || readRegisteredUsers().some((user) => user.email === normalizedEmail)) return null;
  const user: StoredUser = { name: name.trim(), email: normalizedEmail, password, role: "user" };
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