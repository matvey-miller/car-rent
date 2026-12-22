import { describe, expect, it } from "vitest"
import {
    checkCarAvailability,
    isCarAvailableNowInCity,
    type ScheduledRental,
} from "../booking-availability"

function createScheduledRental(
    override: Partial<ScheduledRental> = {}
): ScheduledRental {
    return {
        id: "rental-existing",
        carId: "car-1",
        status: "succeeded",
        pickUpDate: "2030-05-10T10:00:00.000Z",
        dropOffDate: "2030-05-12T10:00:00.000Z",
        pickUpLocation: "Berlin",
        dropOffLocation: "Berlin",
        ...override,
    }
}

describe("checkCarAvailability", () => {
    const reqStartMs = new Date("2030-05-10T10:00:00.000Z").getTime()
    const reqEndMs = new Date("2030-05-15T10:00:00.000Z").getTime()

    it("разрешает аренду, если других броней нет", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            rentals: [],
        })

        expect(result).toEqual({ available: true })
    })

    it("запрещает аренду при прямом пересечении дат", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            rentals: [
                createScheduledRental({
                    pickUpDate: "2030-05-11T10:00:00.000Z",
                    dropOffDate: "2030-05-13T10:00:00.000Z",
                }),
            ],
        })

        expect(result).toEqual({
            available: false,
            reason: "This car is already booked during the selected dates.",
        })
    })

    it("игнорирует отменённые брони при проверке пересечений", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            rentals: [createScheduledRental({ status: "cancelled" })],
        })

        expect(result).toEqual({ available: true })
    })

    it("игнорирует саму текущую бронь через excludeRentalId (для продления)", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            excludeRentalId: "rental-self",
            rentals: [createScheduledRental({ id: "rental-self" })],
        })

        expect(result).toEqual({ available: true })
    })

    it("разрешает аренду встык в одном городе (без учёта регистра и пробелов) с разрывом меньше 48ч", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            rentals: [
                createScheduledRental({
                    pickUpDate: "2030-05-08T10:00:00.000Z",
                    dropOffDate: "2030-05-10T09:00:00.000Z",
                    dropOffLocation: "  berlin ",
                }),
            ],
        })

        expect(result).toEqual({ available: true })
    })

    it("запрещает аренду, если предыдущая закончилась в другом городе меньше чем за 48 часов до старта", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            rentals: [
                createScheduledRental({
                    pickUpDate: "2030-05-06T10:00:00.000Z",
                    dropOffDate: "2030-05-08T11:00:00.000Z", // 47 часов до старта
                    dropOffLocation: "Munich",
                }),
            ],
        })

        expect(result).toEqual({
            available: false,
            reason: "This car will be in Munich at that time. At least 48 hours are required for relocation to Berlin.",
        })
    })

    it("разрешает аренду, если между разными городами ровно 48 часов до старта", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            rentals: [
                createScheduledRental({
                    pickUpDate: "2030-05-06T10:00:00.000Z",
                    dropOffDate: "2030-05-08T10:00:00.000Z", // ровно 48 часов
                    dropOffLocation: "Munich",
                }),
            ],
        })

        expect(result).toEqual({ available: true })
    })

    it("запрещает аренду, если следующая бронь в другом городе начинается раньше чем через 48 часов после возврата", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            rentals: [
                createScheduledRental({
                    pickUpDate: "2030-05-16T10:00:00.000Z", // 24 часа после возврата
                    dropOffDate: "2030-05-18T10:00:00.000Z",
                    pickUpLocation: "Hamburg",
                }),
            ],
        })

        expect(result).toEqual({
            available: false,
            reason: "This car is booked in Hamburg soon after. Dropping off in Berlin requires at least a 48-hour gap.",
        })
    })

    it("разрешает аренду, если до следующей брони в другом городе ровно 48 часов", () => {
        const result = checkCarAvailability({
            reqStartMs,
            reqEndMs,
            pickUpCity: "Berlin",
            dropOffCity: "Berlin",
            rentals: [
                createScheduledRental({
                    pickUpDate: "2030-05-17T10:00:00.000Z", // ровно 48 часов после возврата
                    dropOffDate: "2030-05-19T10:00:00.000Z",
                    pickUpLocation: "Hamburg",
                }),
            ],
        })

        expect(result).toEqual({ available: true })
    })
})

describe("isCarAvailableNowInCity", () => {
    const nowMs = new Date("2030-05-10T10:00:00.000Z").getTime()

    it("возвращает false, если машина сейчас в активной аренде", () => {
        const available = isCarAvailableNowInCity(
            [
                createScheduledRental({
                    pickUpDate: "2030-05-09T10:00:00.000Z",
                    dropOffDate: "2030-05-11T10:00:00.000Z",
                }),
            ],
            "Berlin",
            nowMs
        )

        expect(available).toBe(false)
    })

    it("возвращает false, если прошлая аренда закончилась < 48 часов назад в другом городе", () => {
        const available = isCarAvailableNowInCity(
            [
                createScheduledRental({
                    pickUpDate: "2030-05-07T10:00:00.000Z",
                    dropOffDate: "2030-05-09T10:00:00.000Z", // 24 часа назад
                    dropOffLocation: "Munich",
                }),
            ],
            "Berlin",
            nowMs
        )

        expect(available).toBe(false)
    })

    it("возвращает true, если прошлая аренда закончилась < 48 часов назад в том же городе", () => {
        const available = isCarAvailableNowInCity(
            [
                createScheduledRental({
                    pickUpDate: "2030-05-07T10:00:00.000Z",
                    dropOffDate: "2030-05-09T10:00:00.000Z",
                    dropOffLocation: "Berlin",
                }),
            ],
            "Berlin",
            nowMs
        )

        expect(available).toBe(true)
    })

    it("возвращает true, если прошлая аренда в другом городе закончилась 48+ часов назад", () => {
        const available = isCarAvailableNowInCity(
            [
                createScheduledRental({
                    pickUpDate: "2030-05-05T10:00:00.000Z",
                    dropOffDate: "2030-05-08T10:00:00.000Z", // ровно 48 часов назад
                    dropOffLocation: "Munich",
                }),
            ],
            "Berlin",
            nowMs
        )

        expect(available).toBe(true)
    })

    it("игнорирует отменённые брони", () => {
        const available = isCarAvailableNowInCity(
            [
                createScheduledRental({
                    status: "cancelled",
                    pickUpDate: "2030-05-09T10:00:00.000Z",
                    dropOffDate: "2030-05-11T10:00:00.000Z",
                }),
            ],
            "Berlin",
            nowMs
        )

        expect(available).toBe(true)
    })
})