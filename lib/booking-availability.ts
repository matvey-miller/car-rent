export const RELOCATION_BUFFER_MS = 48 * 60 * 60 * 1000 // 48 часов на перегон между городами

export interface ScheduledRental {
  id?: string
  carId?: string
  status: string
  pickUpDate: string
  dropOffDate: string
  pickUpLocation: string
  dropOffLocation: string
}

export interface AvailabilityCheckInput {
  reqStartMs: number
  reqEndMs: number
  pickUpCity?: string
  dropOffCity?: string
  rentals: ScheduledRental[]
  excludeRentalId?: string
}

export type AvailabilityResult =
  | { available: true }
  | { available: false; reason: string }

function normalizeCity(city: string): string {
  return city.trim().toLowerCase()
}

export function checkCarAvailability({
  reqStartMs,
  reqEndMs,
  pickUpCity,
  dropOffCity,
  rentals,
  excludeRentalId,
}: AvailabilityCheckInput): AvailabilityResult {
  const activeRentals = rentals.filter(
    (r) => r.status !== "cancelled" && (!excludeRentalId || r.id !== excludeRentalId)
  )

  let prevRental: ScheduledRental | null = null
  let prevEndMs = -Infinity

  let nextRental: ScheduledRental | null = null
  let nextStartMs = Infinity

  for (const rental of activeRentals) {
    const bookedStart = new Date(rental.pickUpDate).getTime()
    const bookedEnd = new Date(rental.dropOffDate).getTime()

    if (Number.isNaN(bookedStart) || Number.isNaN(bookedEnd)) continue

    // 1. Прямое пересечение по времени
    if (bookedStart < reqEndMs && bookedEnd > reqStartMs) {
      return {
        available: false,
        reason: "This car is already booked during the selected dates.",
      }
    }

    // 2. Поиск ближайшей предыдущей аренды (заканчивается <= reqStartMs)
    if (bookedEnd <= reqStartMs && bookedEnd > prevEndMs) {
      prevEndMs = bookedEnd
      prevRental = rental
    }

    // 3. Поиск ближайшей следующей аренды (начинается >= reqEndMs)
    if (bookedStart >= reqEndMs && bookedStart < nextStartMs) {
      nextStartMs = bookedStart
      nextRental = rental
    }
  }

  // Проверка буфера 48 часов после предыдущей аренды
  if (prevRental && pickUpCity) {
    const sameCity = normalizeCity(prevRental.dropOffLocation) === normalizeCity(pickUpCity)
    if (!sameCity && reqStartMs - prevEndMs < RELOCATION_BUFFER_MS) {
      return {
        available: false,
        reason: `This car will be in ${prevRental.dropOffLocation} at that time. At least 48 hours are required for relocation to ${pickUpCity}.`,
      }
    }
  }

  // Проверка буфера 48 часов до следующей аренды
  if (nextRental && dropOffCity) {
    const sameCity = normalizeCity(dropOffCity) === normalizeCity(nextRental.pickUpLocation)
    if (!sameCity && nextStartMs - reqEndMs < RELOCATION_BUFFER_MS) {
      return {
        available: false,
        reason: `This car is booked in ${nextRental.pickUpLocation} soon after. Dropping off in ${dropOffCity} requires at least a 48-hour gap.`,
      }
    }
  }

  return { available: true }
}

// Проверка доступности машины "прямо сейчас" в заданном городе (когда даты не указаны)
export function isCarAvailableNowInCity(
  rentals: ScheduledRental[],
  pickUpCity: string,
  nowMs: number = Date.now()
): boolean {
  const activeRentals = rentals.filter((r) => r.status !== "cancelled")

  let prevRental: ScheduledRental | null = null
  let prevEndMs = -Infinity

  for (const rental of activeRentals) {
    const bookedStart = new Date(rental.pickUpDate).getTime()
    const bookedEnd = new Date(rental.dropOffDate).getTime()

    if (Number.isNaN(bookedStart) || Number.isNaN(bookedEnd)) continue

    // Машина прямо сейчас в аренде
    if (bookedStart <= nowMs && bookedEnd > nowMs) {
      return false
    }

    if (bookedEnd <= nowMs && bookedEnd > prevEndMs) {
      prevEndMs = bookedEnd
      prevRental = rental
    }
  }

  // Если последняя аренда закончилась менее 48 часов назад в другом городе — машина недоступна
  if (prevRental) {
    const sameCity = normalizeCity(prevRental.dropOffLocation) === normalizeCity(pickUpCity)
    if (!sameCity && nowMs - prevEndMs < RELOCATION_BUFFER_MS) {
      return false
    }
  }

  return true
}
