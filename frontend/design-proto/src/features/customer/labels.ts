import type { Area, BookingOption, ReservationStatus, Staff } from "../../domain/model";

export const areaLabel: Record<Area, string> = {
  Indoor: "Dalam Ruangan",
  Outdoor: "Luar Ruangan",
  VIP: "VIP",
};
export const requestLabel: Record<BookingOption, string> = {
  "Baby chair": "Kursi Bayi",
  Birthday: "Permintaan Ulang Tahun",
  "Special occasion": "Acara Khusus",
  "Smoke-free": "Area Bebas Rokok",
};
export const staffRole: Record<Staff["role"], string> = {
  "Super Admin": "Super Admin",
  Manager: "Manajer",
  Receptionist: "Resepsionis",
  Cashier: "Kasir",
};
export const reservationLabel: Record<ReservationStatus, string> = {
  Pending: "Menunggu",
  Confirmed: "Dikonfirmasi",
  "Checked-In": "Sudah Check-In",
  Completed: "Selesai",
  Cancelled: "Dibatalkan",
  Rejected: "Ditolak",
  "No-Show": "Tidak Hadir",
};
export const reservationTone: Record<ReservationStatus, string> = {
  Pending: "badge-warning bg-amber-100 text-warning",
  Confirmed: "badge-success bg-green-100 text-success",
  "Checked-In": "badge-info bg-blue-100 text-info",
  Completed: "badge-neutral bg-stone-100 text-muted",
  Cancelled: "badge-error bg-red-100 text-error",
  Rejected: "badge-error bg-red-100 text-error",
  "No-Show": "badge-neutral bg-stone-200 text-base-content",
};
