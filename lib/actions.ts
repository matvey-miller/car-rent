'use server'

import { revalidatePath } from "next/cache"
import Stripe from "stripe"
import type { PaymentFormValues } from "./validations/payment"
import { paymentFormSchema } from "./validations/payment"
import { getRental, requireAuth, requireCar } from "./api"
import { getUserData } from "./user"
import { prisma } from "./prisma"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

/* ==========================================================================
   1. REVIEWS & HISTORY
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

/* ==========================================================================
   2. PAYMENT & STRIPE
   ========================================================================== */

export interface DateValidationObject {
  carId: string
  currentPUD: string
  currentDOD: string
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

async function validateDates({ carId, currentPUD, currentDOD }: DateValidationObject) {
  const allRentals = await prisma.rental.findMany({
    where: { carId, status: { not: "cancelled" } },
  })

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

  const days = calculateRentalDays(dateValidationObject.currentPUD, dateValidationObject.currentDOD)
  const totalPrice = car.pricePerDay * days
  const amountInCents = Math.round(totalPrice * 100)

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: "usd",
    metadata: {
      carId: car.id,
      pickUpDate: dateValidationObject.currentPUD,
      dropOffDate: dateValidationObject.currentDOD,
      days: String(days),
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

  const days = calculateRentalDays(pickUpDate, dropOffDate)
  const totalPrice = car.pricePerDay * days
  const amountInCents = Math.round(totalPrice * 100)

  if (currentPaymentIntent.amount !== amountInCents) {
    throw new Error("Payment was declined")
  }

  const validatedData = paymentFormSchema.parse(payInfo.formData)

  await prisma.rental.create({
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
    },
  })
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

  await stripe.refunds.create({
    payment_intent: rental.paymentIntentId,
  })

  if (rental.extensionPaymentIntentId) {
    await stripe.refunds.create({
      payment_intent: rental.extensionPaymentIntentId,
    })
  }

  await prisma.rental.delete({
    where: { id: rentalId },
  })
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
  const extraDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

  if (extraDays < 1) {
    throw new Error("New drop-off date must be at least 1 day after current drop-off")
  }

  const allCarRentals = await prisma.rental.findMany({
    where: {
      carId: car.id,
      id: { not: rental.id },
      status: { not: "cancelled" },
    },
  })

  for (const other of allCarRentals) {
    const bookedStart = new Date(other.pickUpDate).getTime()
    const bookedEnd = new Date(other.dropOffDate).getTime()

    if (bookedStart < newDropOffMs && bookedEnd > currentDropOffMs) {
      throw new Error("This car is already booked by another customer for the selected dates")
    }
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