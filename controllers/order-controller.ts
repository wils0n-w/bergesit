import { completeOrderWithProof as persistCompletionProof, deleteOrder, readOrders, refundRejectedOrder, updateOrderStatus, type CoachingOrder, type OrderStatus } from "@/models/orders";
import type { AppUser } from "@/models/users";

export function listOrdersFor(user: AppUser): CoachingOrder[] {
  const orders = readOrders();
  if (user.role === "admin") return orders;
  if (user.role === "coach") {
    return orders.filter((order) => order.coachEmail === user.email || (!order.coachEmail && order.coachName === user.name));
  }
  return orders.filter((order) => order.userEmail === user.email);
}

export function changeOrderStatus(user: AppUser, id: string, status: OrderStatus) {
  if (user.role !== "admin" && user.role !== "coach") return { error: "Hanya admin atau coach yang dapat mengubah status pesanan." };
  if (user.role === "coach") {
    const order = readOrders().find((item) => item.id === id);
    if (!order || (order.coachEmail !== user.email && (order.coachEmail || order.coachName !== user.name))) return { error: "Pesanan tidak ditemukan untuk coach ini." };
  }
  const updated = status === "Dibatalkan" && user.role === "coach" ? refundRejectedOrder(id) : updateOrderStatus(id, status);
  return updated ? { order: updated } : { error: "Pesanan tidak ditemukan." };
}

export function removeOrderAsAdmin(user: AppUser, id: string) {
  if (user.role !== "admin") return { error: "Hanya admin yang dapat menghapus pesanan." };
  deleteOrder(id);
  return { success: true };
}

export function completeOrderWithProof(user: AppUser, id: string, imageDataUrl: string) {
  if (user.role !== "coach") return { error: "Hanya coach yang dapat mengunggah bukti sesi." };
  const order = readOrders().find((item) => item.id === id);
  if (!order || (order.coachEmail !== user.email && (order.coachEmail || order.coachName !== user.name))) {
    return { error: "Pesanan tidak ditemukan untuk coach ini." };
  }
  if (!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(imageDataUrl) || imageDataUrl.length > 900_000) {
    return { error: "Bukti harus berupa gambar JPG, PNG, atau WebP berukuran maksimal sekitar 650 KB." };
  }
  try {
    const updated = persistCompletionProof(id, imageDataUrl);
    return updated ? { order: updated } : { error: "Pesanan tidak ditemukan." };
  } catch {
    return { error: "Bukti gagal disimpan. Penyimpanan browser mungkin penuh." };
  }
}