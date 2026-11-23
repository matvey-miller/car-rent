export const bookingStatuses = ["upcoming", "active", "overdue", "completed", "cancelled"] as const
export type BookingStatus = (typeof bookingStatuses)[number]

export interface BookingPoint {
  location: string;
  date: string;
  time: string;
}

export interface Booking {
  id: string;
  status: BookingStatus;
  carName: string;
  carType: string;
  carImage: string;
  pickUp: BookingPoint;
  dropOff: BookingPoint;
  progress: number;     // 0-100, заполненность прогресс-бара
  timeLabel: string;    // "9h 24m left" и т.п.
  lateFee?: number;     // есть только у просроченной аренды
  lateTime?: string;
  fuelPolicy: string;
  mileageLimit: string;
  pin: string;
}

// общие данные заказа — не зависят от статуса
const baseBooking = {
  id: "9761",
  carName: "Nissan GT - R",
  carType: "Sport Car",
  carImage: "/cars/car2adv.png",
  pickUp: { location: "Kota Semarang", date: "20 July 2026", time: "07:00" },
  dropOff: { location: "Kota Semarang", date: "21 July 2026", time: "01:00" },
  fuelPolicy: "Full to Full",
  mileageLimit: "200 km / day",
  pin: "4829",
}

// то, что меняется вместе со статусом
const byStatus: Record<BookingStatus, Pick<Booking, "progress" | "timeLabel" | "lateFee" | "lateTime">> = {
  upcoming:  { progress: 0,   timeLabel: "Starts in 2 days" },
  active:    { progress: 65,  timeLabel: "9h 24m left" },
  overdue:   { progress: 100, timeLabel: "Time is over", lateFee: 45, lateTime: "2h 30m late" },
  completed: { progress: 100, timeLabel: "Rental completed" },
  cancelled: { progress: 0,   timeLabel: "Booking cancelled" },
}

export function getMockBooking(status: BookingStatus): Booking {
  return { ...baseBooking, status, ...byStatus[status] }
}
