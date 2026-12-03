import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import crypto from "crypto"
import { authOptions } from "../app/api/auth/[...nextauth]/route"
import type { BookingDetails, BookingStatus } from "../data/booking"
import type { Car } from "../data/cars"
import type { NewRentalTransaction, Rental, RentalTransaction } from "../data/rentals"
import type { Review } from "../data/reviews"
import { getUserData } from "./user"
import { API_URL, fetchOk } from "./utils"
import QRCode from "qrcode"
import { connection } from "next/server"

export interface CarFilters {
    types: string[];
    capacities: string[];
    maxPrice?: number;
    category?: Car["category"];
    ids?: string[];
    q?: string;
    dateRange?: {
        start: string;
        end: string;
    };
}

export const CARS_PER_PAGE = 9
export const PROFILE_CARDS_LIMIT = 4


/* ==========================================================================
   1. GUARDS ............. проверки сессии, юзера и машины
   2. CARS & REVIEWS ..... получение машин, фильтрация, избранное, отзывы
   3. RENTALS & BOOKING .. получение аренд пользователя и деталей брони
   4. HELPERS ............ форматирование дат, статусов и регулярки
   ========================================================================== */


/* ==========================================================================
   1. GUARDS (Проверки доступа на сервере)
   ========================================================================== */

export async function requireAuth() {
    const session = await getServerSession(authOptions)
    const userId = (session as any)?.user?.id

    if (!userId) {
        redirect("/login")
    }

    return {
        userId: String(userId),
        name: session?.user?.name as string,
        avatar: session?.user?.image as string,
    }
}

export async function requireUser() {
    const userData = await getUserData()
    if (!userData) {
        redirect("/login")
    }
    return userData
}

export async function requireCar(carId: string): Promise<Car> {
    const car = await getCar(carId)
    if (!car) {
        throw new Error("Car is not found")
    }
    return car
}


/* ==========================================================================
   2. CARS & REVIEWS (Получение машин и отзывов)
   ========================================================================== */

export async function getCars(category: Car["category"], limit: number): Promise<Car[]> {
    const res = await fetchOk(`${API_URL}/cars?category=${category}&_limit=${limit}`, { cache: "force-cache" })
    return res.json()
}

export async function getCar(id: string): Promise<Car | null> {
    const res = await fetch(`${API_URL}/cars/${id}`, { cache: "no-store" })
    return res.ok ? res.json() : null
}

export async function getCarsByIds(ids: string[]): Promise<Car[]> {
    if (ids.length === 0) return []

    const query = new URLSearchParams()
    ids.forEach((id) => query.append("id", id))

    const res = await fetchOk(`${API_URL}/cars?${query}`, { cache: "no-store" })
    const cars: Car[] = await res.json()

    return ids.flatMap((id) => cars.filter((car) => car.id === id))
}

export async function getCarsCount(): Promise<number> {
    const res = await fetchOk(`${API_URL}/cars?_limit=1`, { cache: "force-cache" })
    return Number(res.headers.get("X-Total-Count"))
}

export async function getCarsPage(limit: number, filters: CarFilters): Promise<{ cars: Car[]; total: number }> {
    const query = new URLSearchParams({ _limit: String(limit) })

    // 1. Фильтрация по свободным датам
    if (filters.dateRange) {
        const reqStart = new Date(filters.dateRange.start).getTime()
        const reqEnd = new Date(filters.dateRange.end).getTime()

        const rentalsRes = await fetchOk(`${API_URL}/rentals`, { cache: "no-store" })
        const allRentals: NewRentalTransaction[] = await rentalsRes.json()

        const busyCarIds = new Set<string>()

        for (const rental of allRentals) {
            const bookedStart = new Date(rental.pickUpDate).getTime()
            const bookedEnd = new Date(rental.dropOffDate).getTime()

            if (reqStart < bookedEnd && bookedStart < reqEnd) {
                busyCarIds.add(rental.carId)
            }
        }

        busyCarIds.forEach((id) => query.append("id_ne", id))
    }

    // 2. Стандартные фильтры
    filters.types.forEach((type) => query.append("type", type))
    filters.ids?.forEach((id) => query.append("id", id))

    const capacities = filters.capacities.filter((value) => /^\d+$/.test(value))
    if (capacities.length > 0) {
        query.set("capacity_like", capacityPattern(capacities))
    }

    if (filters.maxPrice) {
        query.set("pricePerDay_lte", String(filters.maxPrice))
    }

    if (filters.category) {
        query.set("category", filters.category)
    }

    if (filters.q) {
        query.set("q", filters.q)
    }

    const res = await fetchOk(`${API_URL}/cars?${query}`, { cache: "no-store" })

    return {
        cars: await res.json(),
        total: Number(res.headers.get("X-Total-Count")),
    }
}

export async function getFavoriteCars(count?: number): Promise<Car[]> {
    const userData = await requireUser()

    const ids = userData.favorites || []
    const favoritesIds = count ? ids.slice(0, count) : ids

    const favorites = await getCarsByIds(favoritesIds)
    return favorites || []
}

export async function getRecentCars(count?: number): Promise<Car[]> {
    const userData = await requireUser()

    const ids = userData.recentCars || []
    const recentIds = count ? ids.slice(0, count) : ids

    return await getCarsByIds(recentIds)
}

export async function getReviews(id: string): Promise<Review[]> {
    const res = await fetchOk(`${API_URL}/reviews?carId=${id}&_sort=date&_order=desc`, { cache: "no-store" })
    return res.json()
}


/* ==========================================================================
   3. RENTALS & BOOKING (Получение аренд пользователя)
   ========================================================================== */

export async function getRental(rentalId: string): Promise<RentalTransaction> {
    const { userId } = await requireAuth()

    const res = await fetchOk(`${API_URL}/rentals/${rentalId}`, { cache: "no-store" })
    const rental: RentalTransaction = await res.json()

    if (String(rental.userId) !== String(userId)) {
        throw new Error("Access denied")
    }

    return rental
}

export async function getRentals(): Promise<RentalTransaction[]> {
    const { userId } = await requireAuth()

    const res = await fetchOk(`${API_URL}/rentals?userId=${userId}`, { cache: "no-store" })
    const rentals: RentalTransaction[] = await res.json()

    if (!rentals || rentals.length === 0) {
        return []
    }

    return rentals.sort((a, b) => {
        return new Date(a.pickUpDate).getTime() - new Date(b.pickUpDate).getTime()
    })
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
            carName: car.name,
            carType: car.type,
            carImage: car.image,
            status,
            statusNote,
            startDate: formatDate(rental.pickUpDate),
            endDate: formatDate(rental.dropOffDate),
        }
    })
}

export async function getRentalForContractVerifying(rentalId: string): Promise<RentalTransaction | null> {
    const res = await fetch(`${API_URL}/rentals/${rentalId}`, { cache: "no-store" })
    
    if (res.status === 404) {
        return null // Контракта не существует в БД -> это подделка (InvalidContract)
    }
    if (!res.ok) {
        throw new Error(`Failed to fetch rental: ${res.status}`) // База упала (500) -> уйдет в catch (ContractUnavailable)
    }

    return res.json()
}

export async function getBookingById(rentalId: string): Promise<BookingDetails | null> {
    await connection()
    const user = await requireAuth()

    const res = await fetch(`${API_URL}/rentals/${rentalId}`, { cache: "no-store" })
    if (!res.ok) return null

    const rental: RentalTransaction = await res.json()

    if (String(rental.userId) !== String(user.userId)) {
        return null
    }

    const car = await getCar(rental.carId)
    if (!car) return null

    const status: BookingStatus = rental.status === "cancelled"
        ? "cancelled"
        : determineStatus(rental.pickUpDate, rental.dropOffDate)

    const sig = generateContractSignature(rental)
    const origin = process.env.URL_ORIGIN
    const verifyUrl = `${origin}/verify/${rental.id}?sig=${sig}`
    const qrImage = await QRCode.toDataURL(verifyUrl, {
        margin: 0,
        color: {
            dark: "#1A202C",  // var(--secondary-500)
            light: "#FFFFFF", // var(--white)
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

function capacityPattern(capacities: string[]): string {
    const parts = capacities.map((value) => (value === "8" ? "[89]|\\d{2,}" : value))
    return `^(${parts.join("|")}) People$`
}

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

    if (diffMs <= MINUTE_IN_MS) {
        return `${prefix} now`
    }

    // Меньше 1 часа -> в минутах ("Ends in 45 min")
    if (diffMs < HOUR_IN_MS) {
        const mins = Math.ceil(diffMs / MINUTE_IN_MS)
        return `${prefix} in ${mins} min`
    }

    // Меньше 24 часов -> в часах ("Ends in 1 hour" / "Ends in 5 hours")
    if (diffMs < DAY_IN_MS) {
        const hours = Math.floor(diffMs / HOUR_IN_MS)
        return `${prefix} in ${hours} ${hours === 1 ? "hour" : "hours"}`
    }

    // 24 часа и больше -> дни или месяцы
    const diffDays = Math.floor(diffMs / DAY_IN_MS)
    if (diffDays === 1) {
        return `${prefix} tomorrow`
    }
    if (diffDays < 30) {
        return `${prefix} in ${diffDays} days`
    }

    const months = Math.floor(diffDays / 30)
    return `${prefix} in ${months} ${months === 1 ? "month" : "months"}`
}

function generateStatusNote(status: string, pickUp: string, dropOff: string): string {
    if (status === "upcoming") {
        return getRelativeTimeNote(pickUp, "Starts")
    }

    if (status === "active") {
        return getRelativeTimeNote(dropOff, "Ends")
    }

    if (status === "completed") {
        return "Rental completed"
    }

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

//hash-crypto-signature
export function generateContractSignature(rental: RentalTransaction): string {
    const secretKey = process.env.CONTRACT_SECRET
    if (!secretKey) {
        throw new Error ("Contract couldn't be created")
    }
    const payload = `${rental.id}:${rental.userId}:${rental.carId}:${rental.paymentIntentId}:${rental.totalPrice}`

    return crypto
        .createHmac("sha256", secretKey) // 1. Создаем HMAC-генератор (алгоритм + секрет)
        .update(payload)                 // 2. Передаем строку данных для хеширования
        .digest("hex")                   // 3. Получаем готовый хеш в виде hex-строки
        .slice(0,16)
}