import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { extendBooking } from "../actions"
import { getRental } from "../api"
import { prisma } from "../prisma"
import { requireCar } from "../requires"
import { stripe } from "../stripe"
import {
    RENTAL_ID,
    createMockCar,
    createMockRentalTransaction,
} from "./helpers/helper"

vi.mock("../api", () => ({
    getRental: vi.fn(),
}))

vi.mock("../requires", () => ({
    requireCar: vi.fn(),
}))

vi.mock("../prisma", () => ({
    prisma: {
        rental: {
            findMany: vi.fn(),
            update: vi.fn(),
        },
    },
}))

vi.mock("../stripe", () => ({
    stripe: {
        paymentIntents: {
            retrieve: vi.fn(),
        },
    },
}))

vi.mock("next/cache", () => ({
    revalidatePath: vi.fn(),
}))

const EXT_INTENT_ID = "pi_ext_999"

describe("extendBooking", () => {
    beforeEach(() => {
        vi.resetAllMocks()
    })

    it("(Success) продлевает аренду на 2 дня, обновляет totalPrice и сохраняет originalDropOffDate", async () => {
        const rental = createMockRentalTransaction({
            dropOffDate: "2030-12-10T11:40",
            totalPrice: 3000,
            originalDropOffDate: undefined,
        })
        const newDropOffDate = "2030-12-12T11:40" // +2 дня

        vi.mocked(getRental).mockResolvedValue(rental)
        vi.mocked(requireCar).mockResolvedValue(createMockCar({ pricePerDay: 100 }))
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue({
            status: "succeeded",
            amount: 20000, // 2 дня * $100 * 100 центов
            metadata: {
                rentalId: RENTAL_ID,
                newDropOffDate,
            },
        } as any)

        await extendBooking(RENTAL_ID, newDropOffDate, EXT_INTENT_ID)

        expect(prisma.rental.update).toHaveBeenCalledTimes(1)
        expect(prisma.rental.update).toHaveBeenCalledWith({
            where: { id: RENTAL_ID },
            data: {
                dropOffDate: newDropOffDate,
                totalPrice: 3200,
                originalDropOffDate: "2030-12-10T11:40",
                extensionPaymentIntentId: EXT_INTENT_ID,
            },
        })
        expect(revalidatePath).toHaveBeenCalledWith(`/my-rentals/${RENTAL_ID}`)
        expect(revalidatePath).toHaveBeenCalledWith("/profile")
    })

    it("(Success) при повторном продлении сохраняет первоначальную originalDropOffDate", async () => {
        const rental = createMockRentalTransaction({
            dropOffDate: "2030-12-10T11:40",
            originalDropOffDate: "2030-12-08T11:40",
            totalPrice: 3000,
        })
        const newDropOffDate = "2030-12-11T11:40" // +1 день

        vi.mocked(getRental).mockResolvedValue(rental)
        vi.mocked(requireCar).mockResolvedValue(createMockCar({ pricePerDay: 100 }))
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue({
            status: "succeeded",
            amount: 10000,
            metadata: {
                rentalId: RENTAL_ID,
                newDropOffDate,
            },
        } as any)

        await extendBooking(RENTAL_ID, newDropOffDate, EXT_INTENT_ID)

        expect(prisma.rental.update).toHaveBeenCalledWith({
            where: { id: RENTAL_ID },
            data: expect.objectContaining({
                originalDropOffDate: "2030-12-08T11:40",
                totalPrice: 3100,
            }),
        })
    })

    it("запрещает продлевать отменённую бронь", async () => {
        vi.mocked(getRental).mockResolvedValue(
            createMockRentalTransaction({ status: "cancelled" })
        )
        vi.mocked(requireCar).mockResolvedValue(createMockCar())

        await expect(
            extendBooking(RENTAL_ID, "2030-12-12T11:40", EXT_INTENT_ID)
        ).rejects.toThrow("Cannot extend a cancelled booking")

        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
        expect(prisma.rental.update).not.toHaveBeenCalled()
    })

    it("запрещает продление, если до конца аренды осталось меньше 5 часов", async () => {
        const soonDropOff = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
        const newDropOff = new Date(Date.now() + 50 * 60 * 60 * 1000).toISOString()

        vi.mocked(getRental).mockResolvedValue(
            createMockRentalTransaction({ dropOffDate: soonDropOff })
        )
        vi.mocked(requireCar).mockResolvedValue(createMockCar())

        await expect(
            extendBooking(RENTAL_ID, newDropOff, EXT_INTENT_ID)
        ).rejects.toThrow("Rental can only be extended at least 5 hours before drop-off")

        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
        expect(prisma.rental.update).not.toHaveBeenCalled()
    })

    it("запрещает продление меньше чем на 1 день", async () => {
        vi.mocked(getRental).mockResolvedValue(
            createMockRentalTransaction({ dropOffDate: "2030-12-10T11:40" })
        )
        vi.mocked(requireCar).mockResolvedValue(createMockCar())

        await expect(
            extendBooking(RENTAL_ID, "2030-12-10T15:00", EXT_INTENT_ID)
        ).rejects.toThrow("New drop-off date must be at least 1 day after current drop-off")

        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
        expect(prisma.rental.update).not.toHaveBeenCalled()
    })

    it("запрещает продление, если новая дата пересекается с другой бронью", async () => {
        vi.mocked(getRental).mockResolvedValue(
            createMockRentalTransaction({ dropOffDate: "2030-12-10T11:40" })
        )
        vi.mocked(requireCar).mockResolvedValue(createMockCar())
        vi.mocked(prisma.rental.findMany).mockResolvedValue([
            {
                id: "other-rental",
                status: "succeeded",
                pickUpDate: "2030-12-11T10:00",
                dropOffDate: "2030-12-14T10:00",
                pickUpLocation: "Berlin",
                dropOffLocation: "Berlin",
            },
        ] as any)

        await expect(
            extendBooking(RENTAL_ID, "2030-12-12T11:40", EXT_INTENT_ID)
        ).rejects.toThrow("This car is already booked during the selected dates.")

        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
        expect(prisma.rental.update).not.toHaveBeenCalled()
    })

    it("запрещает продление, если до следующей брони в другом городе остаётся меньше 48 часов", async () => {
        vi.mocked(getRental).mockResolvedValue(
            createMockRentalTransaction({
                dropOffDate: "2030-12-10T11:40",
                dropOffLocation: "Berlin",
            })
        )
        vi.mocked(requireCar).mockResolvedValue(createMockCar())
        vi.mocked(prisma.rental.findMany).mockResolvedValue([
            {
                id: "next-rental",
                status: "succeeded",
                pickUpDate: "2030-12-13T11:40", // всего 24ч после новой даты 12 дек
                dropOffDate: "2030-12-15T11:40",
                pickUpLocation: "Munich",
                dropOffLocation: "Munich",
            },
        ] as any)

        await expect(
            extendBooking(RENTAL_ID, "2030-12-12T11:40", EXT_INTENT_ID)
        ).rejects.toThrow(
            "This car is booked in Munich soon after. Dropping off in Berlin requires at least a 48-hour gap."
        )

        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
        expect(prisma.rental.update).not.toHaveBeenCalled()
    })

    it("отклоняет продление, если платёж в Stripe не прошёл верификацию по сумме или метаданным", async () => {
        const newDropOffDate = "2030-12-12T11:40"

        vi.mocked(getRental).mockResolvedValue(
            createMockRentalTransaction({ dropOffDate: "2030-12-10T11:40" })
        )
        vi.mocked(requireCar).mockResolvedValue(createMockCar({ pricePerDay: 100 }))
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue({
            status: "succeeded",
            amount: 5000, // оплачено $50 вместо $200
            metadata: {
                rentalId: RENTAL_ID,
                newDropOffDate,
            },
        } as any)

        await expect(
            extendBooking(RENTAL_ID, newDropOffDate, EXT_INTENT_ID)
        ).rejects.toThrow("Extension payment verification failed")

        expect(prisma.rental.update).not.toHaveBeenCalled()
        expect(revalidatePath).not.toHaveBeenCalled()
    })
})