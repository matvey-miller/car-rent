import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getRental } from '../api'
import { requireAuth } from '../requires'
import { prisma } from '../prisma' // Именованный импорт в фигурных скобках
import type { Rental } from '@prisma/client'

//default values for tests and for default object in 'createMockRental'
const RENTAL_ID = "rental-1"
const OWNER_ID = "user-1"

vi.mock('../requires', () => ({
    requireAuth: vi.fn()
}))

vi.mock('../prisma', () => ({
    prisma: {
        rental: {
            findUnique: vi.fn()
        }
    }
}))

describe("getRental", () => {
    //сброс моков перед каждым новым тестом, чтобы значения не мешались
    beforeEach(() => {
        vi.resetAllMocks()
    })

    it("Если владелец пытается получить данные о своей брони", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)

        const rental = createMockRental()
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(rental)

        const result = await getRental(RENTAL_ID) //запускаем функцию с тестовыми данными

        //проверка
        expect(result).toEqual({
            ...rental,
            discountPercent: undefined,
            extensionPaymentIntentId: undefined,
            promoCode: undefined,
            originalDropOffDate: undefined,
            createdAt: rental.createdAt.toISOString()
        })
    })

    it("User-1 пытается посмотреть аренду от User-2", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)

        //используем готовый объект с дефолтными даннными и меняем только те, что проверяем
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(createMockRental({userId: "user-2"}))


        await expect(getRental(RENTAL_ID)).rejects.toThrow("Access denied")
    })

    it("User пытается запросить данные отмененной аренды", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        
        //используем готовый объект с дефолтными даннными и меняем только те, что проверяем
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(createMockRental({status: "cancelled"}))

        await expect(getRental(RENTAL_ID)).rejects.toThrow("Access denied")
    })

    it("User пытается запросить данные аренды, которой не существует", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)

        vi.mocked(prisma.rental.findUnique).mockResolvedValue(null)

        await expect(getRental(RENTAL_ID)).rejects.toThrow("Access denied")
    })

    it("Незарегестрированный user пытается получить данные об аренде", async () => {
        vi.mocked(requireAuth).mockRejectedValue(new Error("NEXT_REDIRECT"))

        await expect(getRental(RENTAL_ID)).rejects.toThrow("NEXT_REDIRECT")
        expect(prisma.rental.findUnique).not.toHaveBeenCalled()
    })
})


function createMockRental(override: Partial<Rental> = {}): Rental {
    return {
        id: RENTAL_ID,
        createdAt: new Date('2026-12-04T12:00:00.000Z'),
        carId: "car-1",
        userId: OWNER_ID,
        paymentIntentId: "123456789",
        totalPrice: 3000,
        status: "active",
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