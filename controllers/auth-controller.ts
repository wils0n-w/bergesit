import { findUser, readSession, registerUser, writeSession, type AppUser } from "@/models/users";

export function getCurrentUser() {
  return readSession();
}

export function signIn(email: string, password: string): { user?: AppUser; error?: string } {
  const user = findUser(email, password);
  if (!user) return { error: "Email atau kata sandi belum cocok. Coba lagi, ya." };
  writeSession(user);
  return { user };
}

export function signUp(name: string, email: string, password: string): { user?: AppUser; error?: string } {
  if (name.trim().length < 2) return { error: "Nama minimal 2 karakter." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Masukkan email yang valid." };
  if (password.length < 6) return { error: "Kata sandi minimal 6 karakter." };
  const user = registerUser(name, email, password);
  if (!user) return { error: "Email ini sudah terdaftar. Silakan masuk." };
  writeSession(user);
  return { user };
}

export function signOut() {
  writeSession(null);
}