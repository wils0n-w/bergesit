import { findUser, readSession, registerUser, writeSession, type AppUser, type UserRole } from "@/models/users";

export function getCurrentUser() {
  return readSession();
}

export function signIn(email: string, password: string, selectedRole: UserRole = "user"): { user?: AppUser; error?: string } {
  const user = findUser(email, password, selectedRole);
  if (!user) return { error: "Email, kata sandi, atau jenis akun belum cocok. Coba lagi, ya." };
  writeSession(user);
  return { user };
}

export function signUp(name: string, email: string, password: string, role: "user" | "coach" = "user"): { user?: AppUser; error?: string } {
  if (name.trim().length < 2) return { error: "Nama minimal 2 karakter." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Masukkan email yang valid." };
  if (password.length < 6) return { error: "Kata sandi minimal 6 karakter." };
  const user = registerUser(name, email, password, role);
  if (!user) return { error: "Email ini sudah terdaftar atau akun demo ini tidak dapat didaftarkan." };
  writeSession(user);
  return { user };
}

export function signOut() {
  writeSession(null);
}