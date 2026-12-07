import type { BookingStatus } from "./booking"

export interface RentalTransaction {
  id: string;
  userId: string;
  carId: string;
  paymentIntentId: string;
  totalPrice: number;
  status: "pending" | "succeeded" | "cancelled" | "refunded";

  // Billing Info
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  clientCity: string;

  // Rental Info
  pickUpLocation: string;
  pickUpDate: string; // ISO 8601, включает время

  dropOffLocation: string;
  dropOffDate: string; // ISO 8601, включает время

  createdAt: string; // Дата создания записи

  promoCode?: string | null;
  discountPercent?: number | null;
  termsAccepted?: boolean;

  originalDropOffDate?: string | null;
  extensionPaymentIntentId?: string | null;
}

export type NewRentalTransaction = Omit<RentalTransaction, "id">;

// Данные для длинной карточки аренды в профиле
export interface Rental {
  id: string;
  carId: string;
  carName: string;
  carType: string;
  carImage: string;
  status: BookingStatus;
  statusNote: string;   // "Starts 1 Dec", "Until 25 Nov"
  startDate: string;
  endDate: string;
}

export interface RentalNotification {
  id: string;
  carName: string;
  carType: string;
  carImage: string;
  status: BookingStatus;
  timeText: string;
  dateRange: string;
}
