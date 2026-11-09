import type { Sport } from "@/models/coaches";

export type OrderStatus = "Menunggu" | "Dikonfirmasi" | "Selesai" | "Dibatalkan";

export type CoachingOrder = {
  id: string;
  userEmail: string;
  userName: string;
  coachId: string;
  coachName: string;
  sport: Sport;
  date: string;
  time: string;
  location: string;
  price: number;
  status: OrderStatus;
  createdAt: string;
};

const STORAGE_KEY = "raga.orders.v1";

export function readOrders(): CoachingOrder[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as CoachingOrder[];
  } catch {
    return [];
  }
}

export function writeOrder(order: CoachingOrder) {
  const orders = readOrders();
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([order, ...orders]));
  return order;
}

export function updateOrderStatus(id: string, status: OrderStatus) {
  const orders = readOrders().map((order) => order.id === id ? { ...order, status } : order);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  return orders.find((order) => order.id === id);
}