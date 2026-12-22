import type { Car as PrismaCar, Rental } from "@prisma/client"
import type { Car } from "../../../data/cars"
import type { RentalTransaction } from "../../../data/rentals"
import type { PaymentFormValues } from "../../validations/payment"

export const RENTAL_ID = "rental-1"
export const OWNER_ID = "user-1"
export const CAR_ID = "car-1"

export function createMockRental(override: Partial<Rental> = {}): Rental {
    return {
        id: RENTAL_ID,
        createdAt: new Date("2026-12-04T12:00:00.000Z"),
        carId: CAR_ID,
        userId: OWNER_ID,
        paymentIntentId: "123456789",
        totalPrice: 3000,
        status: "succeeded",
        clientName: "Alex",
        clientPhone: "+0000000000000",
        clientAddress: "Wallstreet 12/3",
        clientCity: "New York",
        pickUpLocation: "Berlin",
        pickUpDate: "2026-12-04T11:40",
        dropOffLocation: "Berlin",
        dropOffDate: "2026-12-10T11:40",
        promoCode: null,
        discountPercent: null,
        termsAccepted: true,
        originalDropOffDate: null,
        extensionPaymentIntentId: null,
        ...override,
    }
}

export function createMockRentalTransaction(
    override: Partial<RentalTransaction> = {}
): RentalTransaction {
    const base = createMockRental()

    return {
        ...base,
        status: "succeeded",
        createdAt: base.createdAt.toISOString(),
        pickUpDate: "2030-12-04T11:40",
        dropOffDate: "2030-12-10T11:40",
        promoCode: undefined,
        discountPercent: undefined,
        originalDropOffDate: undefined,
        extensionPaymentIntentId: undefined,
        ...override,
    }
}

export function createMockCar(override: Partial<Car> = {}): Car {
    return {
        id: CAR_ID,
        name: "Nissan GT-R",
        type: "Sport",
        category: "popular",
        description: "Fast sports car",
        image: "/cars/nissan-gtr.png",
        imageWidth: 300,
        imageHeight: 100,
        gallery: ["/cars/nissan-gtr.png"],
        fuelCapacity: "80L",
        transmission: "Manual",
        capacity: "2 People",
        pricePerDay: 100,
        oldPricePerDay: undefined,
        ...override,
    }
}

export function createMockPrismaCar(override: Partial<PrismaCar> = {}): PrismaCar {
    const base = createMockCar()

    return {
        ...base,
        oldPricePerDay: null,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        ...override,
    }
}

export function createMockPaymentForm(
    override: Partial<PaymentFormValues> = {}
): PaymentFormValues {
    return {
        name: "Alex Mercer",
        phone: "+491234567890",
        address: "Wallstreet 12/3",
        city: "Berlin",
        pickUpLocation: "Berlin",
        pickUpDate: "2030-12-04",
        pickUpTime: "10:00",
        dropOffLocation: "Berlin",
        dropOffDate: "2030-12-07",
        dropOffTime: "10:00",
        cardHolder: "Alex Mercer",
        promoCode: "",
        marketing: false,
        terms: true,
        ...override,
    }
}