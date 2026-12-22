import QRCode from "qrcode"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { generatePinFromId, getBookingById } from "../api"
import { prisma } from "../prisma"
import { requireAuth } from "../requires"
import {
    OWNER_ID,
    RENTAL_ID,
    createMockPrismaCar,
    createMockRental,
} from "./helpers/helper"

vi.mock("next/server", () => ({
    connection: vi.fn(),
}))

vi.mock("../requires", () => ({
    requireAuth: vi.fn(),
}))

vi.mock("../prisma", () => ({
    prisma: {
        rental: {
            findUnique: vi.fn(),
        },
        car: {
            findUnique: vi.fn(),
        },
    },
}))

vi.mock("qrcode", () => ({
    default: {
        toDataURL: vi.fn(),
    },
}))

describe("getBookingById", () => {
    beforeEach(() => {
        vi.resetAllMocks()
        vi.stubEnv("CONTRACT_SECRET", "test-contract-secret")
        vi.stubEnv("URL_ORIGIN", "https://morent.test")
    })

    afterEach(() => {
        vi.unstubAllEnvs()
    })

    it("возвращает полные детали брони для владельца с QR-кодом, PIN и ссылкой верификации", async () => {
        const rental = createMockRental({
            pickUpDate: "2030-12-04T10:00",
            dropOffDate: "2030-12-10T10:00",
        })
        const car = createMockPrismaCar()

        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(rental)
        vi.mocked(prisma.car.findUnique).mockResolvedValue(car)
        vi.mocked(QRCode.toDataURL).mockResolvedValue("data:image/png;base64,fake-qr" as any)

        const result = await getBookingById(RENTAL_ID)

        expect(result).not.toBeNull()
        expect(result?.id).toBe(RENTAL_ID)
        expect(result?.status).toBe("upcoming")
        expect(result?.carName).toBe(car.name)
        expect(result?.pricePerDay).toBe(car.pricePerDay)
        expect(result?.pin).toBe(generatePinFromId(RENTAL_ID))
        expect(result?.qrCodeImage).toBe("data:image/png;base64,fake-qr")
        expect(result?.verifyUrl).toMatch(
            new RegExp(`^https://morent\\.test/verify/${RENTAL_ID}\\?sig=[a-f0-9]{16}$`)
        )
        expect(QRCode.toDataURL).toHaveBeenCalledTimes(1)
    })

    it("возвращает null, если бронь не найдена", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(null)

        const result = await getBookingById(RENTAL_ID)

        expect(result).toBeNull()
        expect(prisma.car.findUnique).not.toHaveBeenCalled()
        expect(QRCode.toDataURL).not.toHaveBeenCalled()
    })

    it("возвращает null, если чужой пользователь пытается открыть чужую бронь (защита IDOR)", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: "HACKER" } as any)
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(createMockRental())

        const result = await getBookingById(RENTAL_ID)

        expect(result).toBeNull()
        expect(prisma.car.findUnique).not.toHaveBeenCalled()
        expect(QRCode.toDataURL).not.toHaveBeenCalled()
    })

    it("возвращает null, если бронь отменена (status: cancelled)", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(
            createMockRental({ status: "cancelled" })
        )

        const result = await getBookingById(RENTAL_ID)

        expect(result).toBeNull()
        expect(prisma.car.findUnique).not.toHaveBeenCalled()
        expect(QRCode.toDataURL).not.toHaveBeenCalled()
    })

    it("возвращает null, если машина для этой брони удалена из БД", async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: OWNER_ID } as any)
        vi.mocked(prisma.rental.findUnique).mockResolvedValue(createMockRental())
        vi.mocked(prisma.car.findUnique).mockResolvedValue(null)

        const result = await getBookingById(RENTAL_ID)

        expect(result).toBeNull()
        expect(QRCode.toDataURL).not.toHaveBeenCalled()
    })
})