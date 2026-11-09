import { readOrders, updateOrderStatus, type CoachingOrder, type OrderStatus } from "@/models/orders";
import type { AppUser } from "@/models/users";

export function listOrdersFor(user: AppUser): CoachingOrder[] {
  const orders = readOrders();
  return user.role === "admin" ? orders : orders.filter((order) => order.userEmail === user.email);
}

export function changeOrderStatus(user: AppUser, id: string, status: OrderStatus) {
  if (user.role !== "admin") return { error: "Hanya admin yang dapat mengubah status pesanan." };
  const updated = updateOrderStatus(id, status);
  return updated ? { order: updated } : { error: "Pesanan tidak ditemukan." };
}