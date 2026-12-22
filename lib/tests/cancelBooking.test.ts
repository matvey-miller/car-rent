import { revalidatePath } from 'next/cache';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cancelBooking } from '../actions';
import { getRental } from '../api';
import { prisma } from '../prisma'; // Именованный импорт в фигурных скобках
import { stripe } from "../stripe";
import { RENTAL_ID, createMockRentalTransaction } from './helpers/rental';


vi.mock("../api", () => ({
    getRental: vi.fn()
}))

vi.mock("../stripe", () => ({
    stripe: {
        refunds: {
            create: vi.fn()
        }
    }
}))

vi.mock("../prisma", () => ({
    prisma: {
        rental: {
            update: vi.fn()
        }
    }
}))

vi.mock("next/cache", () => ({
    revalidatePath: vi.fn()
}))

describe("Тесты проерки отмены аренды", () => {
    //сброс моков перед каждым новым тестом, чтобы значения не мешались
    beforeEach(() => {
        vi.resetAllMocks()
    })
    
    it("(Success) Если владелец аренды пытается отменить свою бронь", async () => {
        const rental =  createMockRentalTransaction()
        vi.mocked(getRental).mockResolvedValue(rental)

        await cancelBooking(RENTAL_ID)

        expect(stripe.refunds.create).toHaveBeenCalledTimes(1)
        expect(stripe.refunds.create).toHaveBeenCalledWith(
            { payment_intent: rental.paymentIntentId },
            { idempotencyKey: `refund-${rental.paymentIntentId}` }
        )

        expect(prisma.rental.update).toHaveBeenCalledTimes(1)
        expect(prisma.rental.update).toHaveBeenCalledWith({
            where: { id: rental.id },
            data: { status: "cancelled" },
        })

        expect(revalidatePath).toHaveBeenCalledTimes(2)
    })

    it("(Success) Если владелец аренды пытается отменить свою бронь, которая была продленна", async () => {
        const rental =  createMockRentalTransaction({extensionPaymentIntentId: "#987654321"})
        vi.mocked(getRental).mockResolvedValue(rental)

        await cancelBooking(RENTAL_ID)

        expect(stripe.refunds.create).toHaveBeenCalledTimes(2)
        expect(stripe.refunds.create).toHaveBeenCalledWith(
            { payment_intent: rental.paymentIntentId },
            { idempotencyKey: `refund-${rental.paymentIntentId}` }
        )
        expect(stripe.refunds.create).toHaveBeenCalledWith(
            { payment_intent: rental.extensionPaymentIntentId },
            { idempotencyKey: `refund-${rental.extensionPaymentIntentId}` }
        )

        expect(prisma.rental.update).toHaveBeenCalledTimes(1)
        expect(prisma.rental.update).toHaveBeenCalledWith({
            where: { id: rental.id },
            data: { status: "cancelled" },
        })

        expect(revalidatePath).toHaveBeenCalledTimes(2)
    })

    it("Если такой аренды не существует", async () => {
        vi.mocked(getRental).mockRejectedValue(new Error ("Аренды не существует"))

        await expect(cancelBooking(RENTAL_ID)).rejects.toThrow("Аренды не существует")
        expect(stripe.refunds.create).not.toHaveBeenCalled()
        expect(prisma.rental.update).not.toHaveBeenCalled()
        expect(revalidatePath).not.toHaveBeenCalled()
    })

    it("Если аренда уже началась", async () => {
        const rental = createMockRentalTransaction({pickUpDate: "2010-12-04T11:40"})
        vi.mocked(getRental).mockResolvedValue(rental)

        await expect(cancelBooking(RENTAL_ID)).rejects.toThrow("Cannot cancel a booking that has already started")
        expect(stripe.refunds.create).not.toHaveBeenCalled()
        expect(prisma.rental.update).not.toHaveBeenCalled()
        expect(revalidatePath).not.toHaveBeenCalled()
    })

    it("Не получилось сделать первый возврат средств", async () => {
        const rental = createMockRentalTransaction()
        vi.mocked(getRental).mockResolvedValue(rental)
        vi.mocked(stripe.refunds.create).mockRejectedValue(new Error ("Ошибка возврата средств"))

        await expect(cancelBooking(RENTAL_ID)).rejects.toThrow("Ошибка возврата средств")
        expect(stripe.refunds.create).toHaveBeenCalledTimes(1)
        expect(prisma.rental.update).not.toHaveBeenCalled()
        expect(revalidatePath).not.toHaveBeenCalled()
    })

    it("Не получилось сделать второй возврат средств", async () => {
        const rental = createMockRentalTransaction({extensionPaymentIntentId: "#987654321"})
        vi.mocked(getRental).mockResolvedValue(rental)
        vi.mocked(stripe.refunds.create)
            .mockResolvedValueOnce({} as any)
            .mockRejectedValueOnce(new Error("Ошибка возврата средств №2"))

        
        await cancelBooking(RENTAL_ID)
        
        await expect(cancelBooking(RENTAL_ID)).rejects.toThrow("Ошибка возврата средств №2") //тут ошибка должна быть
        expect(stripe.refunds.create).toHaveBeenCalledTimes(2)
        expect(prisma.rental.update).not.toHaveBeenCalled()
        expect(revalidatePath).not.toHaveBeenCalled()
    })

    it("Не получилось удалить запись из бд", async () => {
        const rental = createMockRentalTransaction()
        vi.mocked(getRental).mockResolvedValue(rental)
        vi.mocked(prisma.rental.update).mockRejectedValueOnce(new Error ("Ошибка базы данных"))

        await expect(cancelBooking(RENTAL_ID)).rejects.toThrow("Ошибка базы данных")
        expect(stripe.refunds.create).toHaveBeenCalled()
        expect(revalidatePath).not.toHaveBeenCalled()
    })

})


