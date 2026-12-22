import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { generateContractSignature } from "../api"
import { createMockRentalTransaction } from "./helpers/helper"

describe("generateContractSignature", () => {
    beforeEach(() => {
        vi.stubEnv("CONTRACT_SECRET", "test-contract-secret")
    })

    afterEach(() => {
        vi.unstubAllEnvs()
    })

    it("возвращает стабильную 16-символьную hex-подпись для одинаковых данных", () => {
        const rental = createMockRentalTransaction()

        const sig1 = generateContractSignature(rental)
        const sig2 = generateContractSignature(rental)

        expect(sig1).toBe(sig2)
        expect(sig1).toMatch(/^[a-f0-9]{16}$/)
    })

    it("меняет подпись при подмене любого защищённого поля (id, userId, carId, paymentIntentId, totalPrice)", () => {
        const base = createMockRentalTransaction()
        const baseSig = generateContractSignature(base)

        expect(
            generateContractSignature(createMockRentalTransaction({ id: "rental-hacked" }))
        ).not.toBe(baseSig)
        expect(
            generateContractSignature(createMockRentalTransaction({ userId: "HACKER" }))
        ).not.toBe(baseSig)
        expect(
            generateContractSignature(createMockRentalTransaction({ carId: "car-other" }))
        ).not.toBe(baseSig)
        expect(
            generateContractSignature(createMockRentalTransaction({ paymentIntentId: "pi_fake" }))
        ).not.toBe(baseSig)
        expect(
            generateContractSignature(createMockRentalTransaction({ totalPrice: 1 }))
        ).not.toBe(baseSig)
    })

    it("не меняет подпись при изменении полей, не входящих в payload (например, clientName)", () => {
        const sig1 = generateContractSignature(createMockRentalTransaction({ clientName: "Alex" }))
        const sig2 = generateContractSignature(createMockRentalTransaction({ clientName: "John" }))

        expect(sig1).toBe(sig2)
    })

    it("возвращает другую подпись при другом CONTRACT_SECRET", () => {
        const rental = createMockRentalTransaction()
        const sig1 = generateContractSignature(rental)

        vi.stubEnv("CONTRACT_SECRET", "another-secret-key")
        const sig2 = generateContractSignature(rental)

        expect(sig1).not.toBe(sig2)
    })

    it("выбрасывает ошибку, если CONTRACT_SECRET не задан", () => {
        vi.stubEnv("CONTRACT_SECRET", "")
        const rental = createMockRentalTransaction()

        expect(() => generateContractSignature(rental)).toThrow(
            "Contract couldn't be created"
        )
    })
})