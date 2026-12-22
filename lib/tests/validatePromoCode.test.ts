import { beforeEach, describe, expect, it, vi } from "vitest"
import { validatePromoCode } from "../actions"
import { prisma } from "../prisma"

vi.mock("../prisma", () => ({
    prisma: {
        promoCode: {
            findUnique: vi.fn(),
        },
    },
}))

describe("validatePromoCode", () => {
    beforeEach(() => {
        vi.resetAllMocks()
    })

    it("нормализует код (пробелы и регистр) и возвращает скидку для активного промокода", async () => {
        vi.mocked(prisma.promoCode.findUnique).mockResolvedValue({
            id: "promo-1",
            code: "SAVE20",
            discountPercent: 20,
            active: true,
            createdAt: new Date("2026-01-01T00:00:00.000Z"),
        })

        const result = await validatePromoCode("  save20  ")

        expect(prisma.promoCode.findUnique).toHaveBeenCalledWith({
            where: { code: "SAVE20" },
        })
        expect(result).toEqual({
            valid: true,
            code: "SAVE20",
            discountPercent: 20,
        })
    })

    it("возвращает ошибку при пустой строке и не обращается к БД", async () => {
        const result = await validatePromoCode("   ")

        expect(result).toEqual({
            valid: false,
            error: "Please enter a promo code",
        })
        expect(prisma.promoCode.findUnique).not.toHaveBeenCalled()
    })

    it("возвращает ошибку, если промокод не найден", async () => {
        vi.mocked(prisma.promoCode.findUnique).mockResolvedValue(null)

        const result = await validatePromoCode("NOPE")

        expect(result).toEqual({
            valid: false,
            error: "Invalid or expired promo code",
        })
    })

    it("отклоняет неактивный промокод (active: false)", async () => {
        vi.mocked(prisma.promoCode.findUnique).mockResolvedValue({
            id: "promo-2",
            code: "OLD10",
            discountPercent: 10,
            active: false,
            createdAt: new Date("2026-01-01T00:00:00.000Z"),
        })

        const result = await validatePromoCode("OLD10")

        expect(result).toEqual({
            valid: false,
            error: "Invalid or expired promo code",
        })
    })

    it("отклоняет промокод с некорректным процентом скидки (<= 0 или >= 100)", async () => {
        vi.mocked(prisma.promoCode.findUnique)
            .mockResolvedValueOnce({
                id: "promo-3",
                code: "ZERO",
                discountPercent: 0,
                active: true,
                createdAt: new Date("2026-01-01T00:00:00.000Z"),
            })
            .mockResolvedValueOnce({
                id: "promo-4",
                code: "FREE100",
                discountPercent: 100,
                active: true,
                createdAt: new Date("2026-01-01T00:00:00.000Z"),
            })

        expect(await validatePromoCode("ZERO")).toEqual({
            valid: false,
            error: "Invalid or expired promo code",
        })
        expect(await validatePromoCode("FREE100")).toEqual({
            valid: false,
            error: "Invalid or expired promo code",
        })
    })
})