export const bookingStatuses = ["upcoming", "active", "overdue", "completed", "cancelled"] as const
export type BookingStatus = (typeof bookingStatuses)[number]

export interface BookingPoint {
  location: string;
  date: string;
  time: string;
}

export interface BookingDetails {
  id: string;
  carId: string;
  status: BookingStatus;
  carName: string;
  carType: string;
  carImage: string;
  pricePerDay: number;
  pickUpISO: string;
  dropOffISO: string;
  pickUp: BookingPoint;
  dropOff: BookingPoint;
  fuelPolicy: string;
  mileageLimit: string;
  pin: string;
  qrCodeImage: string;
  verifyUrl: string;
}