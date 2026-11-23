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
}

export type NewRentalTransaction = Omit<RentalTransaction, "id">;

// Данные для длинной карточки аренды в профиле
export interface Rental {
  id: string;
  carName: string;
  carType: string;
  carImage: string;
  status: BookingStatus;
  statusNote: string;   // "Starts 1 Dec", "Until 25 Nov"
  startDate: string;
  endDate: string;
}

// Моки, чтобы видеть визуал. Потом заменишь данными из базы
export const mockRentals: Rental[] = [
  {
    id: "9761",
    carName: "Nissan GT - R",
    carType: "Sport",
    carImage: "/cars/car2adv.png",
    status: "upcoming",
    statusNote: "Starts 1 Dec",
    startDate: "1 Dec",
    endDate: "5 Dec",
  },
  {
    id: "9762",
    carName: "Koenigsegg",
    carType: "Sport",
    carImage: "/cars/car1adv.png",
    status: "active",
    statusNote: "Until 25 Nov",
    startDate: "20 Nov",
    endDate: "25 Nov",
  },
]