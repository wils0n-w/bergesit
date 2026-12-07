import type { Sport } from "@/models/coaches";

export type OrderStatus = "Menunggu" | "Dikonfirmasi" | "Selesai" | "Dibatalkan";
export type PaymentMethod = "QRIS" | "Transfer Bank" | "Kartu Debit/Kredit";
export type PaymentStatus = "Sudah Dibayar" | "Dikembalikan";

export type CoachingOrder = {
  id: string;
  userEmail: string;
  userName: string;
  coachId: string;
  coachEmail?: string;
  coachName: string;
  sport: Sport;
  date: string;
  time: string;
  location: string;
  price: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  coachNotified: boolean;
  createdAt: string;
  completionProof?: string;
  proofAddedAt?: string;
};

const STORAGE_KEY = "raga.orders.v1";

export function readOrders(): CoachingOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as Partial<CoachingOrder>[];
    return stored.map((order) => ({
      ...order,
      paymentMethod: order.paymentMethod ?? "QRIS",
      paymentStatus: order.paymentStatus === "Dikembalikan" ? "Dikembalikan" : "Sudah Dibayar",
      coachNotified: order.coachNotified ?? false,
    })) as CoachingOrder[];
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

export function deleteOrder(id: string) {
  const orders = readOrders().filter((order) => order.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

export function refundRejectedOrder(id: string) {
  const orders = readOrders().map((order) => order.id === id
    ? { ...order, status: "Dibatalkan" as const, paymentStatus: "Dikembalikan" as const, coachNotified: true }
    : order);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  return orders.find((order) => order.id === id);
}

export function completeOrderWithProof(id: string, imageDataUrl: string) {
  const updatedOrders = readOrders().map((order) => order.id === id
    ? { ...order, status: "Selesai" as const, completionProof: imageDataUrl, proofAddedAt: new Date().toISOString() }
    : order);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));
  return updatedOrders.find((order) => order.id === id);
}