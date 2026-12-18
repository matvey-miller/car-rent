'use client'
import PaymentSection from "./PaymentSection"
import PaymentField from "./PaymentField"
import { type ReactNode, useState } from "react"
import { CardNumberElement, CardExpiryElement, CardCvcElement } from "@stripe/react-stripe-js"
import type { StripeElementChangeEvent } from "@stripe/stripe-js"
import { CreditCard, Calendar, User, Lock, LucideIcon } from "lucide-react"

// Stripe рисует поля в iframe, поэтому стили передаются сюда, а не через CSS
const stripeStyle = {
    base: {
        fontSize: "14px",
        fontWeight: "500",
        color: "#1A202C",
        "::placeholder": { color: "#90A3BF" },
    },
    invalid: { color: "#FF4423" },
}

export default function PaymentMethodSection() {
    const [stripeErrors, setStripeErrors] = useState<Record<string, string>>({})

    const handleStripeChange = (field: string) => (event: StripeElementChangeEvent) => {
        setStripeErrors((prev) => ({
            ...prev,
            [field]: event.error ? event.error.message : "",
        }))
    }

    return (
        <PaymentSection title="Payment Method" text="Please enter your payment method" step={3}>
            <div className="rounded-[10px] bg-bg-color p-[16px] md:p-[24px]">
                <div className="flex items-center justify-between h-[24px]">
                    <span className="flex items-center gap-[12px] md:gap-[16px]">
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="card"
                            checked
                            readOnly
                            aria-label="Credit Card"
                            className="payment-radio"
                        />
                        <span className="text-s-8 font-semibold tracking-[-0.02em] text-secondary-500">
                            Credit Card
                        </span>
                    </span>

                    <span className="flex items-center gap-[12px] md:gap-[16px]" aria-hidden="true">
                        <img src="/payment/visa.svg" alt="" />
                        <img src="/payment/mastercard.svg" alt="" />
                    </span>
                </div>

                <div className="payment-card-fields grid grid-cols-1 gap-y-[20px] md:grid-cols-2 md:gap-y-[24px] md:gap-x-[32px] mt-[24px] md:mt-[28px]">
                    <StripeField label="Card Number" error={stripeErrors.cardNumber} icon={CreditCard}>
                        <CardNumberElement
                            options={{ style: stripeStyle, placeholder: "Card number" }}
                            onChange={handleStripeChange("cardNumber")}
                        />
                    </StripeField>

                    <StripeField label="Expiration Date" error={stripeErrors.expiry} icon={Calendar}>
                        <CardExpiryElement
                            options={{ style: stripeStyle, placeholder: "MM / YY" }}
                            onChange={handleStripeChange("expiry")}
                        />
                    </StripeField>

                    <PaymentField label="Card Holder" name="cardHolder" placeholder="Card holder" icon={User} />
                    

                    <StripeField label="CVC" error={stripeErrors.cvc} icon={Lock}>
                        <CardCvcElement
                            options={{ style: stripeStyle, placeholder: "CVC" }}
                            onChange={handleStripeChange("cvc")}
                        />
                    </StripeField>
                </div>
            </div>
        </PaymentSection>
    )
}

// подпись + обёртка в стиле .payment-field, внутри которой живёт iframe Stripe
function StripeField({ label, error, icon: Icon , children }: { label: string; error?: string; icon: LucideIcon; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-[12px]">
            <div className="flex gap-[5px] items-center">
                {Icon && (<Icon className="field-icon" aria-hidden="true"/>)}
                <span className="payment-label">{label}</span>
            </div>
            
            <div className={`payment-field flex flex-col justify-center ${error ? "border-red-500" : ""}`}>
                {children}
            </div>
            {error && <span className="text-s-10 font-medium text-red-500">{error}</span>}
        </div>
    )
}
