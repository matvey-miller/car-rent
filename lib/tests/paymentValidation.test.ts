import { describe, expect, it } from "vitest"
import { paymentFormSchema } from "../validations/payment"
import { createMockPaymentForm } from "./helpers/helper"

describe("paymentFormSchema (Zod)", () => {
    it("пропускает полностью валидную форму", () => {
        const form = createMockPaymentForm()
        const result = paymentFormSchema.safeParse(form)

        expect(result.success).toBe(true)
    })

    it("разрешает время с шагом 30 минут (:00 и :30)", () => {
        const form = createMockPaymentForm({
            pickUpTime: "09:30",
            dropOffTime: "23:00",
        })

        expect(paymentFormSchema.safeParse(form).success).toBe(true)
    })

    it("отклоняет время, не кратное 30 минутам (например, 10:15)", () => {
        const form = createMockPaymentForm({ pickUpTime: "10:15" })
        const result = paymentFormSchema.safeParse(form)

        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toBe(
                "Time must be in 30-minute intervals (:00 or :30)"
            )
        }
    })

    it("отклоняет форму без согласия с условиями (terms: false)", () => {
        const form = createMockPaymentForm({ terms: false })
        const result = paymentFormSchema.safeParse(form)

        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toBe(
                "You must agree to the terms and conditions and privacy policy"
            )
        }
    })

    it("отклоняет слишком короткие поля (имя, телефон, адрес)", () => {
        const form = createMockPaymentForm({
            name: "A",
            phone: "12345",
            address: "123",
        })
        const result = paymentFormSchema.safeParse(form)

        expect(result.success).toBe(false)
        if (!result.success) {
            const messages = result.error.issues.map((i) => i.message)
            expect(messages).toContain("Name is too short")
            expect(messages).toContain("Phone must be at least 10 characters")
            expect(messages).toContain("Address is too short")
        }
    })

    it("пропускает форму без необязательных полей promoCode и marketing", () => {
        const form = createMockPaymentForm({
            promoCode: undefined,
            marketing: undefined,
        })

        expect(paymentFormSchema.safeParse(form).success).toBe(true)
    })
})