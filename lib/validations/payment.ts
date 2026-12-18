import { z } from "zod"

const HALF_HOUR_TIME_REGEX = /^([01]\d|2[0-3]):(00|30)$/

export const paymentFormSchema = z.object({
    name: z.string().min(2, "Name is too short"),
    phone: z.string().min(10, "Phone must be at least 10 characters"),
    address: z.string().min(5, "Address is too short"),
    city: z.string().min(2, "City name is too short"),

    pickUpLocation: z.string().min(1, "Please select a pick-up location"),
    pickUpDate: z.string().min(1, "Please select a pick-up date"),
    pickUpTime: z
        .string()
        .min(1, "Please select a pick-up time")
        .regex(HALF_HOUR_TIME_REGEX, "Time must be in 30-minute intervals (:00 or :30)"),

    dropOffLocation: z.string().min(1, "Please select a drop-off location"),
    dropOffDate: z.string().min(1, "Please select a drop-off date"),
    dropOffTime: z
        .string()
        .min(1, "Please select a drop-off time")
        .regex(HALF_HOUR_TIME_REGEX, "Time must be in 30-minute intervals (:00 or :30)"),

    cardHolder: z.string().min(2, "Card holder name is too short"),
    promoCode: z.string().optional(),

    marketing: z.boolean().optional(),
    terms: z.boolean().refine((v) => v === true, {
        message: "You must agree to the terms and conditions and privacy policy",
    }),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>