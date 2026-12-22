import { revalidatePath } from "next/cache"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { rentCar } from "../actions"
import { prisma } from "../prisma"
import { requireAuth, requireCar } from "../requires"
import { stripe } from "../stripe"
import {
    CAR_ID,
    OWNER_ID,
    createMockCar,
    createMockPaymentForm,
} from "./helpers/helper"

vi.mock("../requires", () => ({
    requireAuth: vi.fn(),
    requireCar: vi.fn(),
}))

vi.mock("../prisma", () => ({
    prisma: {
        rental: {
            findMany: vi.fn(),
            findUnique: vi.fn(),
            create: vi.fn(),
        },
        promoCode: {
            findUnique: vi.fn(),
        },
        user: {
            update: vi.fn(),
        },
        $transaction: vi.fn(),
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

const PAYMENT_INTENT_ID = "pi_test_123"

function createValidPaymentIntent(override: Record<string, any> = {}) {
    return {
        id: PAYMENT_INTENT_ID,
        status: "succeeded",
        amount: 30000, // 3 дня * $100 * 100 центов
        latest_charge: { refunded: false, amount_refunded: 0 },
        metadata: {
            carId: CAR_ID,
            pickUpDate: "2030-12-04T10:00",
            dropOffDate: "2030-12-07T10:00",
            pickUpLocation: "Berlin",
            dropOffLocation: "Berlin",
            promoCode: "",
            discountPercent: "0",
        },
        ...override,
    }
}

describe("rentCar", () => {
    beforeEach(() => {
        vi.resetAllMocks()
    })

    it("(Success) создаёт аренду без промокода, сохраняет сумму и обновляет кэш /profile", async () => {
        const formData = createMockPaymentForm()
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(requireCar).mockResolvedValue(createMockCar({ pricePerDay: 100 }))
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(null)
        vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue(
            createValidPaymentIntent() as any
        )
        vi.mocked(prisma.$transaction).mockResolvedValue([{ id: "created-rental-1" }, {}] as any)

        const rentalId = await rentCar({
            carId: CAR_ID,
            paymentIntentId: PAYMENT_INTENT_ID,
            formData,
        })

        expect(rentalId).toBe("created-rental-1")
        expect(prisma.rental.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                userId: OWNER_ID,
                carId: CAR_ID,
                paymentIntentId: PAYMENT_INTENT_ID,
                totalPrice: 300,
                status: "succeeded",
                promoCode: null,
                discountPercent: null,
            }),
        })
        expect(prisma.user.update).toHaveBeenCalledWith({
            where: { id: OWNER_ID },
            data: { marketingOptIn: false },
        })
        expect(prisma.$transaction).toHaveBeenCalledTimes(1)
        expect(revalidatePath).toHaveBeenCalledWith("/profile")
    })

    it("(Success) корректно применяет активный промокод 20% и проверяет скидочную сумму в Stripe", async () => {
        const formData = createMockPaymentForm({ promoCode: "save20", marketing: true })
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(requireCar).mockResolvedValue(createMockCar({ pricePerDay: 100 }))
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(prisma.promoCode.findUnique).mockResolvedValue({
            id: "promo-1",
            code: "SAVE20",
            discountPercent: 20,
            active: true,
            createdAt: new Date("2026-01-01T00:00:00.000Z"),
        })
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(null)
        vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue(
            createValidPaymentIntent({
                amount: 24000, // 300 * 0.8 = $240
                metadata: {
                    carId: CAR_ID,
                    pickUpDate: "2030-12-04T10:00",
                    dropOffDate: "2030-12-07T10:00",
                    pickUpLocation: "Berlin",
                    dropOffLocation: "Berlin",
                    promoCode: "SAVE20",
                    discountPercent: "20",
                },
            }) as any
        )
        vi.mocked(prisma.$transaction).mockResolvedValue([{ id: "created-rental-2" }, {}] as any)

        const rentalId = await rentCar({
            carId: CAR_ID,
            paymentIntentId: PAYMENT_INTENT_ID,
            formData,
        })

        expect(rentalId).toBe("created-rental-2")
        expect(prisma.rental.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                totalPrice: 240,
                promoCode: "SAVE20",
                discountPercent: 20,
            }),
        })
        expect(prisma.user.update).toHaveBeenCalledWith({
            where: { id: OWNER_ID },
            data: { marketingOptIn: true },
        })
    })

    it("отклоняет повторное использование одного paymentIntentId", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(requireCar).mockResolvedValue(createMockCar())
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(prisma.rental.findUnique).mockResolvedValue({ id: "already-exists" } as any)

        await expect(
            rentCar({
                carId: CAR_ID,
                paymentIntentId: PAYMENT_INTENT_ID,
                formData: createMockPaymentForm(),
            })
        ).rejects.toThrow("Payment was already used")

        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
        expect(prisma.$transaction).not.toHaveBeenCalled()
    })

    it("отклоняет аренду при подмене суммы оплаты в Stripe", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(requireCar).mockResolvedValue(createMockCar({ pricePerDay: 100 }))
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(null)
        vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue(
            createValidPaymentIntent({ amount: 10000 }) as any // оплачено $100 вместо $300
        )

        await expect(
            rentCar({
                carId: CAR_ID,
                paymentIntentId: PAYMENT_INTENT_ID,
                formData: createMockPaymentForm(),
            })
        ).rejects.toThrow("Payment was declined")

        expect(prisma.$transaction).not.toHaveBeenCalled()
        expect(revalidatePath).not.toHaveBeenCalled()
    })

    it("отклоняет аренду, если по платежу уже был сделан возврат (refunded)", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(requireCar).mockResolvedValue(createMockCar({ pricePerDay: 100 }))
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(null)
        vi.mocked(stripe.paymentIntents.retrieve).mockResolvedValue(
            createValidPaymentIntent({
                latest_charge: { refunded: true, amount_refunded: 30000 },
            }) as any
        )

        await expect(
            rentCar({
                carId: CAR_ID,
                paymentIntentId: PAYMENT_INTENT_ID,
                formData: createMockPaymentForm(),
            })
        ).rejects.toThrow("Payment was declined")

        expect(prisma.$transaction).not.toHaveBeenCalled()
    })

    it("запрещает бронь, если машина уже занята на выбранные даты", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(requireCar).mockResolvedValue(createMockCar())
        vi.mocked(prisma.rental.findMany).mockResolvedValue([
            {
                id: "other-rental",
                status: "succeeded",
                pickUpDate: "2030-12-05T10:00",
                dropOffDate: "2030-12-06T10:00",
                pickUpLocation: "Berlin",
                dropOffLocation: "Berlin",
            },
        ] as any)

        await expect(
            rentCar({
                carId: CAR_ID,
                paymentIntentId: PAYMENT_INTENT_ID,
                formData: createMockPaymentForm(),
            })
        ).rejects.toThrow("This car is already booked during the selected dates.")

        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
        expect(prisma.$transaction).not.toHaveBeenCalled()
    })

    it("отклоняет аренду, если передан невалидный промокод", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(requireCar).mockResolvedValue(createMockCar())
        vi.mocked(prisma.rental.findMany).mockResolvedValue([])
        vi.mocked(prisma.promoCode.findUnique).mockResolvedValue(null)

        await expect(
            rentCar({
                carId: CAR_ID,
                paymentIntentId: PAYMENT_INTENT_ID,
                formData: createMockPaymentForm({ promoCode: "FAKECODE" }),
            })
        ).rejects.toThrow("Invalid or expired promo code")

        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
        expect(prisma.$transaction).not.toHaveBeenCalled()
    })

    it("падает на Zod-валидации, если не приняты условия (terms: false)", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(requireCar).mockResolvedValue(createMockCar())

        await expect(
            rentCar({
                carId: CAR_ID,
                paymentIntentId: PAYMENT_INTENT_ID,
                formData: createMockPaymentForm({ terms: false }),
            })
        ).rejects.toThrow("You must agree to the terms and conditions and privacy policy")

        expect(prisma.rental.findMany).not.toHaveBeenCalled()
        expect(stripe.paymentIntents.retrieve).not.toHaveBeenCalled()
    })
})