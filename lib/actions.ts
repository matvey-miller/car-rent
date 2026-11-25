'use server'

import { revalidatePath } from "next/cache"
import Stripe from "stripe"

import type { NewRentalTransaction } from "../data/rentals"
import type { NewReview } from "../data/reviews"
import { getRental, requireAuth, requireCar } from "./api"
import { getUserData } from "./user"
import { API_URL, fetchOk } from "./utils"
import { paymentFormSchema, type PaymentFormValues } from "./validations/payment"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)


/* ==========================================================================
   1. REVIEWS & HISTORY ... отправка отзыва и сохранение в историю просмотров
   2. PAYMENT & STRIPE .... создание платежа и запись новой аренды
   3. BOOKING ACTIONS ..... отмена аренды и возврат средств (Refund)
   ========================================================================== */


/* ==========================================================================
   1. REVIEWS & HISTORY (Отзывы и история просмотров)
   ========================================================================== */

export async function postReview(carId: string, rating: number, comment: string): Promise<void> {
    const { name, avatar } = await requireAuth()

    const review: NewReview = {
        carId,
        user: { name, avatar, role: "Verified Customer" },
        rating,
        comment,
        date: new Date().toISOString().slice(0, 10),
    }

    await fetchOk(`${API_URL}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(review),
    })
}

export async function saveRecentCar(carId: string): Promise<void> {
    const userData = await getUserData()
    if (!userData) return

    const currentRecent: string[] = userData.recentCars || []
    const newRecent = [carId, ...currentRecent.filter((id) => id !== carId)].slice(0, 10)

    await fetchOk(`${API_URL}/users/${userData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recentCars: newRecent }),
    })
}


/* ==========================================================================
   2. PAYMENT & STRIPE (Оплата и создание аренды)
   ========================================================================== */

export interface DateValidationObject {
    carId: string;
    currentPUD: string;
    currentDOD: string;
}

export interface RentCarDTO {
    carId: string;
    paymentIntentId: string;
    formData: PaymentFormValues;
}

async function validateDates({ carId, currentPUD, currentDOD }: DateValidationObject) {
    const res = await fetchOk(`${API_URL}/rentals?carId=${carId}`)
    const allRentals: NewRentalTransaction[] = await res.json()

    const reqStart = new Date(currentPUD).getTime()
    const reqEnd = new Date(currentDOD).getTime()
    const now = Date.now()

    if (reqStart < now) {
        throw new Error("Pick-up date cannot be in the past")
    }

    if (reqEnd <= reqStart) {
        throw new Error("Drop-off date must be after pick-up date")
    }

    for (const rental of allRentals) {
        const bookedStart = new Date(rental.pickUpDate).getTime()
        const bookedEnd = new Date(rental.dropOffDate).getTime()

        if (bookedStart <= reqEnd && bookedEnd >= reqStart) {
            throw new Error("This car is already booked in this time")
        }
    }
}

export async function createPaymentIntent(dateValidationObject: DateValidationObject) {
    const car = await requireCar(dateValidationObject.carId)

    await validateDates(dateValidationObject)

    const amountInCents = car.pricePerDay * 100

    const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: "usd",
        metadata: {
            carId: car.id,
            pickUpDate: dateValidationObject.currentPUD,
            dropOffDate: dateValidationObject.currentDOD,
        },
    })

    return paymentIntent.client_secret
}

export async function rentCar(payInfo: RentCarDTO) {
    const { userId } = await requireAuth()
    const car = await requireCar(payInfo.carId)

    const intentId = payInfo.paymentIntentId
    const pickUpDate = `${payInfo.formData.pickUpDate}T${payInfo.formData.pickUpTime}`
    const dropOffDate = `${payInfo.formData.dropOffDate}T${payInfo.formData.dropOffTime}`

    const currentPaymentIntent = await stripe.paymentIntents.retrieve(intentId)

    if (
        currentPaymentIntent.status !== "succeeded" ||
        currentPaymentIntent.metadata.carId !== car.id ||
        currentPaymentIntent.metadata.pickUpDate !== pickUpDate ||
        currentPaymentIntent.metadata.dropOffDate !== dropOffDate
    ) {
        throw new Error("Payment was declined")
    }

    const amountInCents: number = car.pricePerDay * 100
    if (currentPaymentIntent.amount !== amountInCents) {
        throw new Error("Payment was declined")
    }

    const validatedData = paymentFormSchema.parse(payInfo.formData)

    const rentObject: NewRentalTransaction = {
        userId,
        carId: car.id,
        paymentIntentId: intentId,
        totalPrice: car.pricePerDay,
        status: "succeeded",
        createdAt: new Date().toISOString(),

        clientName: validatedData.name,
        clientPhone: validatedData.phone,
        clientAddress: validatedData.address,
        clientCity: validatedData.city,

        pickUpLocation: validatedData.pickUpLocation,
        pickUpDate,
        dropOffLocation: validatedData.dropOffLocation,
        dropOffDate,
    }

    await fetchOk(`${API_URL}/rentals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rentObject),
    })
}


/* ==========================================================================
   3. BOOKING ACTIONS (Отмена аренды и возврат средств)
   ========================================================================== */

export async function cancelBooking(rentalId: string) {
    const rental = await getRental(rentalId)

    const now = Date.now()
    const pickUpTime = new Date(rental.pickUpDate).getTime()

    if (now >= pickUpTime) {
        throw new Error("Cannot cancel a booking that has already started")
    }

    await stripe.refunds.create({
        payment_intent: rental.paymentIntentId,
    })

    await deleteRental(rentalId)
    revalidatePath("/profile")
}

async function deleteRental(rentalId: string) {
    await fetchOk(`${API_URL}/rentals/${rentalId}`, {
        method: "DELETE",
    })
}