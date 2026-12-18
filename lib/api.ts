import crypto from "crypto"
import type { BookingDetails, BookingStatus } from "../data/booking"
import type { Car } from "../data/cars"
import type { Rental, RentalTransaction } from "../data/rentals"
import type { Review } from "../data/reviews"
import QRCode from "qrcode"
import { connection } from "next/server"
import { prisma } from "./prisma"
import {
  checkCarAvailability,
  isCarAvailableNowInCity,
  type ScheduledRental,
} from "./booking-availability"
import { requireAuth, requireUser } from "./requires"

export interface CarFilters {
  types: string[]
  capacities: string[]
  maxPrice?: number
  category?: Car["category"]
  ids?: string[]
  q?: string
  puCity?: string
  doCity?: string
  dateRange?: {
    start: string
    end: string
  }
}

export const CARS_PER_PAGE = 9
export const PROFILE_CARDS_LIMIT = 4

/* ==========================================================================
2. CARS & REVIEWS
   ========================================================================== */

// Вспомогательная функция для преобразования Prisma Car в наш интерфейс Car
function mapPrismaCar(car: any): Car {
  return {
    ...car,
    category: car.category as Car["category"],
    oldPricePerDay: car.oldPricePerDay ?? undefined
  }
}

export async function getCars(category: Car["category"], limit: number): Promise<Car[]> {
  const cars = await prisma.car.findMany({
    where: { category },
    take: limit,
  })
  return cars.map(mapPrismaCar)
}

export async function getCar(id: string): Promise<Car | null> {
  const car = await prisma.car.findUnique({
    where: { id },
  })
  return car ? mapPrismaCar(car) : null
}

export async function getCarsByIds(ids: string[]): Promise<Car[]> {
  if (ids.length === 0) return []
  const cars = await prisma.car.findMany({
    where: { id: { in: ids } },
  })
  const mappedCars = cars.map(mapPrismaCar)
  return ids.flatMap((id) => mappedCars.filter((car) => car.id === id))
}

export async function getCarsCount(): Promise<number> {
  return prisma.car.count()
}

export async function getCarsPage(limit: number, filters: CarFilters): Promise<{ cars: Car[]; total: number }> {
  const where: any = {}

  if (filters.dateRange || filters.puCity) {
    if (!filters.dateRange && filters.puCity) {
      await connection()
    }

    const allRentals = await prisma.rental.findMany({
      where: { status: { not: "cancelled" } },
      select: {
        id: true,
        carId: true,
        status: true,
        pickUpDate: true,
        dropOffDate: true,
        pickUpLocation: true,
        dropOffLocation: true,
      },
    })

    const rentalsByCar = new Map<string, ScheduledRental[]>()
    for (const rental of allRentals) {
      const list = rentalsByCar.get(rental.carId) || []
      list.push(rental)
      rentalsByCar.set(rental.carId, list)
    }

    const busyCarIds = new Set<string>()
    const nowMs = Date.now()

    if (filters.dateRange) {
      const reqStartMs = new Date(filters.dateRange.start).getTime()
      const reqEndMs = new Date(filters.dateRange.end).getTime()

      if (!Number.isNaN(reqStartMs) && !Number.isNaN(reqEndMs)) {
        for (const [carId, carRentals] of rentalsByCar.entries()) {
          const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: filters.puCity,
            dropOffCity: filters.doCity,
            rentals: carRentals,
          })
          if (!result.available) {
            busyCarIds.add(carId)
          }
        }
      }
    } else if (filters.puCity) {
      for (const [carId, carRentals] of rentalsByCar.entries()) {
        if (!isCarAvailableNowInCity(carRentals, filters.puCity, nowMs)) {
          busyCarIds.add(carId)
        }
      }
    }

    if (busyCarIds.size > 0) {
      where.id = { notIn: Array.from(busyCarIds) }
    }
  }

  if (filters.ids && filters.ids.length > 0) {
    where.id = where.id ? { ...where.id, in: filters.ids } : { in: filters.ids }
  }

  if (filters.types.length > 0) {
    where.type = { in: filters.types }
  }

  if (filters.capacities.length > 0) {
    where.OR = filters.capacities.map((c) =>
      c === "8" ? { capacity: { contains: "8" } } : { capacity: { startsWith: c } }
    )
  }

  if (filters.maxPrice) {
    where.pricePerDay = { lte: filters.maxPrice }
  }

  if (filters.category) {
    where.category = filters.category
  }

  if (filters.q) {
    const arrayOfSearchWords = filters.q.trim().split(/\s+/).filter(Boolean)
    if (arrayOfSearchWords.length > 0) {
      where.AND = arrayOfSearchWords.map((word) => ({
        OR: [
          { name: { contains: word, mode: "insensitive" } },
          { description: { contains: word, mode: "insensitive" } },
          { fuelCapacity: { contains: word, mode: "insensitive" } },
          { transmission: { contains: word, mode: "insensitive" } },
          { capacity: { contains: word, mode: "insensitive" } },
          { type: { contains: word, mode: "insensitive" } }
        ]
      })
      )
    }
  }


  const [cars, total] = await Promise.all([
    prisma.car.findMany({ where, take: limit }),
    prisma.car.count({ where }),
  ])

  return {
    cars: cars.map(mapPrismaCar),
    total,
  }
}

export async function getFavoriteCars(count?: number): Promise<Car[]> {
  const userData = await requireUser()
  const ids = userData.favorites || []
  const favoritesIds = count ? ids.slice(0, count) : ids
  return getCarsByIds(favoritesIds)
}

export async function getRecentCars(count?: number): Promise<Car[]> {
  const userData = await requireUser()
  const ids = userData.recentCars || []
  const recentIds = count ? ids.slice(0, count) : ids
  return getCarsByIds(recentIds)
}

export async function getReviews(id: string): Promise<Review[]> {
  const reviews = await prisma.review.findMany({
    where: { carId: id },
    orderBy: { date: "desc" },
  })

  // Возвращаем в формате, который ожидает фронтенд и интерфейс Review
  return reviews.map((r) => ({
    id: r.id,
    carId: r.carId,
    rating: r.rating,
    comment: r.comment,
    date: r.date,
    user: {
      name: r.userName,
      avatar: r.userAvatar,
      role: r.userRole as any,
    },
  }))
}

/* ==========================================================================
3. RENTALS & BOOKING
   ========================================================================== */

export async function getRental(rentalId: string): Promise<RentalTransaction> {
  const { userId } = await requireAuth()

  const rental = await prisma.rental.findUnique({
    where: { id: rentalId },
  })

  if (!rental || String(rental.userId) !== String(userId) || rental.status === "cancelled") {
    throw new Error("Access denied")
  }

  return {
    ...rental,
    status: rental.status as any,
    promoCode: rental.promoCode ?? undefined,
    discountPercent: rental.discountPercent ?? undefined,
    originalDropOffDate: rental.originalDropOffDate ?? undefined,
    extensionPaymentIntentId: rental.extensionPaymentIntentId ?? undefined,
    createdAt: rental.createdAt.toISOString(),
  }
}

export async function getRentals(): Promise<RentalTransaction[]> {
  const { userId } = await requireAuth()

  const rentals = await prisma.rental.findMany({
    where: {
      userId,
      status: { not: "cancelled" },
    },
    orderBy: { pickUpDate: "asc" },
  })

  return rentals.map((r) => ({
    ...r,
    status: r.status as any,
    promoCode: r.promoCode ?? undefined,
    discountPercent: r.discountPercent ?? undefined,
    originalDropOffDate: r.originalDropOffDate ?? undefined,
    extensionPaymentIntentId: r.extensionPaymentIntentId ?? undefined,
    createdAt: r.createdAt.toISOString(),
  }))
}

export async function getFormattedRentals(): Promise<Rental[]> {
  await connection()
  const rawRentals = await getRentals()
  if (rawRentals.length === 0) return []

  const carIds = rawRentals.map((r) => r.carId)
  const cars = await getCarsByIds(carIds)

  return rawRentals.map((rental) => {
    const car = cars.find((c) => c.id === rental.carId)!
    const status = determineStatus(rental.pickUpDate, rental.dropOffDate)
    const statusNote = generateStatusNote(status, rental.pickUpDate, rental.dropOffDate)

    return {
      id: rental.id,
      carId: rental.carId,
      carName: car?.name || "Car",
      carType: car?.type || "",
      carImage: car?.image || "",
      status,
      statusNote,
      startDate: formatDate(rental.pickUpDate),
      endDate: formatDate(rental.dropOffDate),
    }
  })
}

export async function getRentalForContractVerifying(rentalId: string): Promise<RentalTransaction | null> {
  const rental = await prisma.rental.findUnique({
    where: { id: rentalId },
  })

  if (!rental) return null

  return {
    ...rental,
    status: rental.status as any,
    promoCode: rental.promoCode ?? undefined,
    discountPercent: rental.discountPercent ?? undefined,
    originalDropOffDate: rental.originalDropOffDate ?? undefined,
    extensionPaymentIntentId: rental.extensionPaymentIntentId ?? undefined,
    createdAt: rental.createdAt.toISOString(),
  }
}

export async function getBookingById(rentalId: string): Promise<BookingDetails | null> {
  await connection()
  const user = await requireAuth()

  const rental = await prisma.rental.findUnique({
    where: { id: rentalId },
  })

  if (!rental || String(rental.userId) !== String(user.userId) || rental.status === "cancelled") {
    return null
  }

  const car = await getCar(rental.carId)
  if (!car) return null

  const status: BookingStatus =
    rental.status === "cancelled"
      ? "cancelled"
      : determineStatus(rental.pickUpDate, rental.dropOffDate)

  const sig = generateContractSignature({
    ...rental,
    status: rental.status as any,
    promoCode: rental.promoCode ?? undefined,
    discountPercent: rental.discountPercent ?? undefined,
    originalDropOffDate: rental.originalDropOffDate ?? undefined,
    extensionPaymentIntentId: rental.extensionPaymentIntentId ?? undefined,
    createdAt: rental.createdAt.toISOString(),
  })

  const origin = process.env.URL_ORIGIN || ""
  const verifyUrl = `${origin}/verify/${rental.id}?sig=${sig}`
  const qrImage = await QRCode.toDataURL(verifyUrl, {
    margin: 0,
    color: {
      dark: "#1A202C",
      light: "#FFFFFF",
    },
  })

  return {
    id: String(rental.id),
    carId: car.id,
    status,
    carName: car.name,
    carType: car.type,
    carImage: `/${car.image.replace(/^\//, "")}`,
    pricePerDay: car.pricePerDay,
    pickUpISO: rental.pickUpDate,
    dropOffISO: rental.dropOffDate,
    pickUp: formatBookingPoint(rental.pickUpLocation, rental.pickUpDate),
    dropOff: formatBookingPoint(rental.dropOffLocation, rental.dropOffDate),
    fuelPolicy: "Full to Full",
    mileageLimit: "200 km / day",
    pin: generatePinFromId(String(rental.id)),
    qrCodeImage: qrImage,
    verifyUrl: verifyUrl,
  }
}

/* ==========================================================================
4. HELPERS
   ========================================================================== */

const MINUTE_IN_MS = 1000 * 60
const HOUR_IN_MS = MINUTE_IN_MS * 60
const DAY_IN_MS = HOUR_IN_MS * 24

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
}

function determineStatus(pickUp: string, dropOff: string): "upcoming" | "active" | "completed" {
  const now = Date.now()
  const start = new Date(pickUp).getTime()
  const end = new Date(dropOff).getTime()

  if (now < start) return "upcoming"
  if (now >= start && now <= end) return "active"
  return "completed"
}

function getRelativeTimeNote(targetISO: string, prefix: "Starts" | "Ends"): string {
  const diffMs = new Date(targetISO).getTime() - Date.now()
  if (diffMs <= MINUTE_IN_MS) return `${prefix} now`
  if (diffMs < HOUR_IN_MS) return `${prefix} in ${Math.ceil(diffMs / MINUTE_IN_MS)} min`
  if (diffMs < DAY_IN_MS) {
    const hours = Math.floor(diffMs / HOUR_IN_MS)
    return `${prefix} in ${hours} ${hours === 1 ? "hour" : "hours"}`
  }
  const diffDays = Math.floor(diffMs / DAY_IN_MS)
  if (diffDays === 1) return `${prefix} tomorrow`
  if (diffDays < 30) return `${prefix} in ${diffDays} days`
  const months = Math.floor(diffDays / 30)
  return `${prefix} in ${months} ${months === 1 ? "month" : "months"}`
}

function generateStatusNote(status: string, pickUp: string, dropOff: string): string {
  if (status === "upcoming") return getRelativeTimeNote(pickUp, "Starts")
  if (status === "active") return getRelativeTimeNote(dropOff, "Ends")
  if (status === "completed") return "Rental completed"
  return ""
}

function formatBookingPoint(location: string, isoDate: string) {
  const [datePart, timePart] = isoDate.split("T")
  const dateObj = new Date(isoDate)
  const formattedDate = !isNaN(dateObj.getTime())
    ? dateObj.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : datePart

  return {
    location,
    date: formattedDate,
    time: timePart ? timePart.slice(0, 5) : "00:00",
  }
}

export function generatePinFromId(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9000
  }
  return String(1000 + Math.abs(hash))
}

export function generateContractSignature(rental: RentalTransaction): string {
  const secretKey = process.env.CONTRACT_SECRET
  if (!secretKey) {
    throw new Error("Contract couldn't be created")
  }
  const payload = `${rental.id}:${rental.userId}:${rental.carId}:${rental.paymentIntentId}:${rental.totalPrice}`
  return crypto.createHmac("sha256", secretKey).update(payload).digest("hex").slice(0, 16)
}