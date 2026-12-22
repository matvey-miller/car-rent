import { RentalTransaction } from "../../../data/rentals"
import { Rental } from "@prisma/client"
//default values for tests and for default object in 'createMockRental'
export const RENTAL_ID = "rental-1"
export const OWNER_ID = "user-1"

export function createMockRental(override: Partial<Rental> = {}): Rental {
    return {
        id: RENTAL_ID,
        createdAt: new Date('2026-12-04T12:00:00.000Z'),
        carId: "car-1",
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
        ...override
    }
}

export function createMockRentalTransaction(override: Partial<RentalTransaction> = {}): RentalTransaction {
    return {
        id: RENTAL_ID,
        createdAt: new Date('2026-11-20T12:00:00.000Z').toISOString(),
        carId: "car-1",
        userId: OWNER_ID,
        paymentIntentId: "123456789",
        totalPrice: 3000,
        status: "succeeded",
        clientName: "Alex",
        clientPhone: "+0000000000000",
        clientAddress: "Wallstreet 12/3",
        clientCity: "New York",
        pickUpLocation: "Berlin",
        pickUpDate: "2140-12-04T11:40",
        dropOffLocation: "Berlin",
        dropOffDate: "2030-12-10T11:40",
        promoCode: undefined,
        discountPercent: undefined,
        termsAccepted: true,
        originalDropOffDate: undefined,
        extensionPaymentIntentId: undefined,
        ...override
    }
}