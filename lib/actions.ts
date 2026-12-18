'use server'

import { getServerSession } from "next-auth"
import { revalidatePath } from "next/cache"
import Stripe from "stripe"
import { authOptions } from "../app/api/auth/[...nextauth]/route"
import type { BookingStatus } from "../data/booking"
import type { RentalNotification } from "../data/rentals"
import type { PaymentFormValues } from "./validations/payment"
import { paymentFormSchema } from "./validations/payment"
import { getRental } from "./api"
import { getUserData } from "./user"
import { prisma } from "./prisma"
import { checkCarAvailability } from "./booking-availability"
import { calculateTimeState, getLiveStatus } from "./booking-time"
import {requireAuth, requireCar} from "./requires"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

/* ==========================================================================
   1. REVIEWS, HISTORY & NOTIFICATIONS
   ========================================================================== */

export async function postReview(carId: string, rating: number, comment: string): Promise<void> {
    const { name, avatar } = await requireAuth()

    await prisma.review.create({
        data: {
            carId,
            userName: name || "Verified Customer",
            userAvatar: avatar || "/users/default.svg",
            userRole: "Verified Customer",
            rating,
            comment,
            date: new Date().toISOString().slice(0, 10),
        },
    })
}

export async function saveRecentCar(carId: string): Promise<void> {
    const userData = await getUserData()
    if (!userData) return

    const currentRecent: string[] = userData.recentCars || []
    const newRecent = [carId, ...currentRecent.filter((id) => id !== carId)].slice(0, 10)

    await prisma.user.update({
        where: { id: userData.id },
        data: { recentCars: newRecent },
    })
}

export interface RentalNotificationsResponse {
    authenticated: boolean
    notifications: RentalNotification[]
}

function formatShortDate(isoDate: string): string {
    const date = new Date(isoDate)
    if (Number.isNaN(date.getTime())) return isoDate
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
}

export async function getRentalNotifications(): Promise<RentalNotificationsResponse> {
    const session = await getServerSession(authOptions)
    const userId = (session as any)?.user?.id

    if (!userId) {
        return { authenticated: false, notifications: [] }
    }

    const rentals = await prisma.rental.findMany({
        where: {
            userId: String(userId),
            status: { not: "cancelled" },
        },
        include: {
            car: true,
        },
    })

    const now = Date.now()

    const candidates: Array<{
        notification: RentalNotification
        priority: number
        sortKey: number
    }> = []

    for (const rental of rentals) {
        const serverStatus: BookingStatus =
            rental.status === "overdue"
                ? "overdue"
                : rental.status === "cancelled"
                    ? "cancelled"
                    : "active"

        const liveStatus = getLiveStatus(rental.pickUpDate, rental.dropOffDate, serverStatus)

        // Исключаем завершённые и отменённые аренды
        if (liveStatus === "completed" || liveStatus === "cancelled") {
            continue
        }

        const pickUpMs = new Date(rental.pickUpDate).getTime()
        const dropOffMs = new Date(rental.dropOffDate).getTime()
        const timeState = calculateTimeState(
            rental.pickUpDate,
            rental.dropOffDate,
            liveStatus,
            rental.car.pricePerDay
        )

        const timeText =
            liveStatus === "overdue"
                ? timeState.lateTime
                    ? `Overdue (${timeState.lateTime})`
                    : "Overdue"
                : timeState.timeLabel

        // Сортировка по срочности:
        // 0: overdue и active — по возрастанию времени до dropOffDate (просроченные и скорые возвраты сверху)
        // 1: upcoming — по возрастанию времени до pickUpDate (дальние старты в самом низу)
        const isUrgentGroup = liveStatus === "overdue" || liveStatus === "active"
        const priority = isUrgentGroup ? 0 : 1
        const sortKey = isUrgentGroup ? dropOffMs - now : pickUpMs - now

        candidates.push({
            priority,
            sortKey,
            notification: {
                id: rental.id,
                carName: rental.car.name,
                carType: rental.car.type,
                carImage: `/${rental.car.image.replace(/^\//, "")}`,
                status: liveStatus,
                timeText,
                dateRange: `${formatShortDate(rental.pickUpDate)} – ${formatShortDate(rental.dropOffDate)}`,
            },
        })
    }

    candidates.sort((a, b) => a.priority - b.priority || a.sortKey - b.sortKey)

    return {
        authenticated: true,
        notifications: candidates.map((item) => item.notification),
    }
}

/* ==========================================================================
   2. PROMO CODES, PAYMENT & STRIPE
   ========================================================================== */

export interface PromoValidationResult {
    valid: boolean
    code?: string
    discountPercent?: number
    error?: string
}

async function resolveActivePromoCode(rawCode?: string): Promise<{ code: string; discountPercent: number } | null> {
    const normalized = rawCode?.trim().toUpperCase()
    if (!normalized) return null

    const promo = await prisma.promoCode.findUnique({
        where: { code: normalized },
    })

    if (!promo || !promo.active || promo.discountPercent <= 0 || promo.discountPercent >= 100) {
        return null
    }

    return {
        code: promo.code,
        discountPercent: promo.discountPercent,
    }
}

export async function validatePromoCode(code: string): Promise<PromoValidationResult> {
    const normalized = code.trim().toUpperCase()
    if (!normalized) {
        return { valid: false, error: "Please enter a promo code" }
    }

    const promo = await resolveActivePromoCode(normalized)
    if (!promo) {
        return { valid: false, error: "Invalid or expired promo code" }
    }

    return {
        valid: true,
        code: promo.code,
        discountPercent: promo.discountPercent,
    }
}

export interface DateValidationObject {
    carId: string
    currentPUD: string
    currentDOD: string
    pickUpLocation: string
    dropOffLocation: string
    promoCode?: string
}

export interface RentCarDTO {
    carId: string
    paymentIntentId: string
    formData: PaymentFormValues
}

const DAY_IN_MS = 1000 * 60 * 60 * 24

function calculateRentalDays(pickUpISO: string, dropOffISO: string): number {
    const startMs = new Date(pickUpISO).getTime()
    const endMs = new Date(dropOffISO).getTime()
    const diffDays = Math.ceil((endMs - startMs) / DAY_IN_MS)
    return Math.max(1, diffDays)
}

function calculatePricing(pricePerDay: number, days: number, discountPercent = 0) {
    const subtotal = pricePerDay * days
    const amountInCents = Math.round(subtotal * (1 - discountPercent / 100) * 100)
    const totalPrice = amountInCents / 100
    return { subtotal, amountInCents, totalPrice }
}

//Для UX при заполнении формы, сразу проверка дат
export async function checkRentalDates({ carId, currentPUD, currentDOD, pickUpLocation, dropOffLocation }: Omit<DateValidationObject, "promoCode">): Promise<string> {
    await requireAuth() //может выбросить REDIRECT_LOGIN поэтому вне try catch
    try {
        await requireCar(carId)
        await validateDates({carId, currentPUD, currentDOD, pickUpLocation, dropOffLocation})
        return ""
    } catch (error)  {
        if (error instanceof RentalDatesValidationError) {
            return error.message
        }
        
        console.error("checkRentalDates failed:", error)
        return "Error, please try again" 
    }
    
} 

class RentalDatesValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "RentalDatesValidationError"
    }
}

async function validateDates(
    { carId, currentPUD, currentDOD, pickUpLocation, dropOffLocation }: DateValidationObject,
    options?: { allowPastPickUp?: boolean }
) {
    const reqStart = new Date(currentPUD).getTime()
    const reqEnd = new Date(currentDOD).getTime()
    const now = Date.now()

    if (Number.isNaN(reqStart) || Number.isNaN(reqEnd)) {
        throw new RentalDatesValidationError("Invalid rental dates")
    }

    if (!options?.allowPastPickUp && reqStart < now) {
        throw new RentalDatesValidationError("Pick-up date cannot be in the past")
    }

    if (reqEnd <= reqStart) {
        throw new RentalDatesValidationError("Drop-off date must be after pick-up date")
    }

    const allRentals = await prisma.rental.findMany({
        where: { carId, status: { not: "cancelled" } },
        select: {
            id: true,
            status: true,
            pickUpDate: true,
            dropOffDate: true,
            pickUpLocation: true,
            dropOffLocation: true,
        },
    })


    const availability = checkCarAvailability({
        reqStartMs: reqStart,
        reqEndMs: reqEnd,
        pickUpCity: pickUpLocation,
        dropOffCity: dropOffLocation,
        rentals: allRentals,
    })

    if ("reason" in availability) {
        throw new RentalDatesValidationError(availability.reason)
    }
}

export async function createPaymentIntent(dateValidationObject: DateValidationObject) {
    await requireAuth()
    const car = await requireCar(dateValidationObject.carId)
    await validateDates(dateValidationObject)

    const trimmedPromo = dateValidationObject.promoCode?.trim()
    let promo: { code: string; discountPercent: number } | null = null

    if (trimmedPromo) {
        promo = await resolveActivePromoCode(trimmedPromo)
        if (!promo) {
            throw new Error("Invalid or expired promo code")
        }
    }

    const days = calculateRentalDays(dateValidationObject.currentPUD, dateValidationObject.currentDOD)
    const { amountInCents } = calculatePricing(car.pricePerDay, days, promo?.discountPercent ?? 0)

    const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: "usd",
        metadata: {
            carId: car.id,
            pickUpDate: dateValidationObject.currentPUD,
            dropOffDate: dateValidationObject.currentDOD,
            pickUpLocation: dateValidationObject.pickUpLocation,
            dropOffLocation: dateValidationObject.dropOffLocation,
            days: String(days),
            promoCode: promo?.code ?? "",
            discountPercent: String(promo?.discountPercent ?? 0),
        },
    })

    return paymentIntent.client_secret
}

export async function rentCar(payInfo: RentCarDTO): Promise<string> {
    const { userId } = await requireAuth()
    const car = await requireCar(payInfo.carId)
    const validatedData = paymentFormSchema.parse(payInfo.formData)

    const intentId = payInfo.paymentIntentId
    const pickUpDate = `${validatedData.pickUpDate}T${validatedData.pickUpTime}`
    const dropOffDate = `${validatedData.dropOffDate}T${validatedData.dropOffTime}`

    await validateDates(
        {
            carId: car.id,
            currentPUD: pickUpDate,
            currentDOD: dropOffDate,
            pickUpLocation: validatedData.pickUpLocation,
            dropOffLocation: validatedData.dropOffLocation,
        },
        { allowPastPickUp: true }
    )

    const trimmedPromo = validatedData.promoCode?.trim()
    let promo: { code: string; discountPercent: number } | null = null

    if (trimmedPromo) {
        promo = await resolveActivePromoCode(trimmedPromo)
        if (!promo) {
            throw new Error("Invalid or expired promo code")
        }
    }

    const days = calculateRentalDays(pickUpDate, dropOffDate)
    const { amountInCents, totalPrice } = calculatePricing(car.pricePerDay, days, promo?.discountPercent ?? 0)

    const existingRental = await prisma.rental.findUnique({
        where: { paymentIntentId: intentId },
        select: { id: true },
    })
    if (existingRental) {
        throw new Error("Payment was already used")
    }

    const currentPaymentIntent = await stripe.paymentIntents.retrieve(intentId, {
        expand: ["latest_charge"],
    })

    const latestCharge =
        typeof currentPaymentIntent.latest_charge === "object" &&
        currentPaymentIntent.latest_charge !== null
            ? currentPaymentIntent.latest_charge
            : null

    const isRefunded = Boolean(
        latestCharge?.refunded || (latestCharge?.amount_refunded ?? 0) > 0
    )

    if (
        isRefunded ||
        currentPaymentIntent.status !== "succeeded" ||
        currentPaymentIntent.metadata.carId !== car.id ||
        currentPaymentIntent.metadata.pickUpDate !== pickUpDate ||
        currentPaymentIntent.metadata.dropOffDate !== dropOffDate ||
        currentPaymentIntent.metadata.pickUpLocation !== validatedData.pickUpLocation ||
        currentPaymentIntent.metadata.dropOffLocation !== validatedData.dropOffLocation ||
        (currentPaymentIntent.metadata.promoCode || "") !== (promo?.code || "") ||
        Number(currentPaymentIntent.metadata.discountPercent || 0) !== (promo?.discountPercent || 0) ||
        currentPaymentIntent.amount !== amountInCents
    ) {
        throw new Error("Payment was declined")
    }

    const [createdRental] = await prisma.$transaction([
        prisma.rental.create({
            data: {
                userId,
                carId: car.id,
                paymentIntentId: intentId,
                totalPrice,
                status: "succeeded",
                clientName: validatedData.name,
                clientPhone: validatedData.phone,
                clientAddress: validatedData.address,
                clientCity: validatedData.city,
                pickUpLocation: validatedData.pickUpLocation,
                pickUpDate,
                dropOffLocation: validatedData.dropOffLocation,
                dropOffDate,
                promoCode: promo?.code ?? null,
                discountPercent: promo?.discountPercent ?? null,
                termsAccepted: true,
            },
        }),
        prisma.user.update({
            where: { id: userId },
            data: {
                marketingOptIn: Boolean(validatedData.marketing),
            },
        }),
    ])

    revalidatePath("/profile")

    return createdRental.id
}

/* ==========================================================================
   3. BOOKING ACTIONS
   ========================================================================== */

export async function cancelBooking(rentalId: string) {
    const rental = await getRental(rentalId)

    const now = Date.now()
    const pickUpTime = new Date(rental.pickUpDate).getTime()

    if (now >= pickUpTime) {
        throw new Error("Cannot cancel a booking that has already started")
    }

    await stripe.refunds.create(
        { payment_intent: rental.paymentIntentId },
        { idempotencyKey: `refund-${rental.paymentIntentId}` }
    )

    if (rental.extensionPaymentIntentId) {
        await stripe.refunds.create(
            { payment_intent: rental.extensionPaymentIntentId },
            { idempotencyKey: `refund-${rental.extensionPaymentIntentId}` }
        )
    }

    await prisma.rental.update({
        where: { id: rentalId },
        data: { status: "cancelled" },
    })

    revalidatePath(`/my-rentals/${rentalId}`)
    revalidatePath("/profile")
}

const FIVE_HOURS_MS = 5 * 60 * 60 * 1000

export interface ExtendBookingDTO {
    rentalId: string
    newDropOffDate: string
}

async function validateExtensionAndCalculate(rentalId: string, newDropOffDate: string) {
    const rental = await getRental(rentalId)
    const car = await requireCar(rental.carId)

    if (rental.status === "cancelled") {
        throw new Error("Cannot extend a cancelled booking")
    }

    const now = Date.now()
    const currentDropOffMs = new Date(rental.dropOffDate).getTime()
    const newDropOffMs = new Date(newDropOffDate).getTime()

    if (currentDropOffMs - now < FIVE_HOURS_MS) {
        throw new Error("Rental can only be extended at least 5 hours before drop-off")
    }

    const diffMs = newDropOffMs - currentDropOffMs
    const extraDays = Math.round(diffMs / DAY_IN_MS)

    if (extraDays < 1) {
        throw new Error("New drop-off date must be at least 1 day after current drop-off")
    }

    const allCarRentals = await prisma.rental.findMany({
        where: {
            carId: car.id,
            id: { not: rental.id },
            status: { not: "cancelled" },
        },
        select: {
            id: true,
            status: true,
            pickUpDate: true,
            dropOffDate: true,
            pickUpLocation: true,
            dropOffLocation: true,
        },
    })

    // Проверяем и пересечение с другими бронями, и 48-часовой буфер до следующей аренды в другом городе
    const availability = checkCarAvailability({
        reqStartMs: currentDropOffMs,
        reqEndMs: newDropOffMs,
        dropOffCity: rental.dropOffLocation,
        rentals: allCarRentals,
        excludeRentalId: rental.id,
    })

    if ("reason" in availability) {
        throw new Error(availability.reason)
    }

    const extraPrice = extraDays * car.pricePerDay
    return { rental, car, extraDays, extraPrice }
}

export async function createExtensionPaymentIntent({ rentalId, newDropOffDate }: ExtendBookingDTO) {
    const { rental, car, extraDays, extraPrice } = await validateExtensionAndCalculate(rentalId, newDropOffDate)

    const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(extraPrice * 100),
        currency: "usd",
        metadata: {
            type: "rental_extension",
            rentalId: String(rental.id),
            carId: car.id,
            newDropOffDate,
            extraDays: String(extraDays),
        },
    })

    return {
        clientSecret: paymentIntent.client_secret,
        extraDays,
        extraPrice,
    }
}

export async function extendBooking(rentalId: string, newDropOffDate: string, paymentIntentId: string) {
    const { rental, extraPrice } = await validateExtensionAndCalculate(rentalId, newDropOffDate)

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (
        paymentIntent.status !== "succeeded" ||
        paymentIntent.metadata.rentalId !== String(rental.id) ||
        paymentIntent.metadata.newDropOffDate !== newDropOffDate ||
        paymentIntent.amount !== Math.round(extraPrice * 100)
    ) {
        throw new Error("Extension payment verification failed")
    }

    await prisma.rental.update({
        where: { id: rentalId },
        data: {
            dropOffDate: newDropOffDate,
            totalPrice: rental.totalPrice + extraPrice,
            originalDropOffDate: rental.originalDropOffDate || rental.dropOffDate,
            extensionPaymentIntentId: paymentIntentId,
        },
    })

    revalidatePath(`/my-rentals/${rental.id}`)
    revalidatePath("/profile")
}
