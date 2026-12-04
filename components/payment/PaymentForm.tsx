'use client'
import BillingInfoSection from "../../components/payment/BillingInfoSection"
import RentalInfoSection from "../../components/payment/RentalInfoSection"
import PaymentMethodSection from "../../components/payment/PaymentMethodSection"
import ConfirmationSection from "../../components/payment/ConfirmationSection"
import { Suspense, type ReactNode } from "react"
import ClientStripeProvider from "../../components/payment/ClientStripeProvider"
import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { paymentFormSchema, PaymentFormValues } from "../../lib/validations/payment"

export default function PaymentForm({ children }: { children: ReactNode }) {
    const methods = useForm<PaymentFormValues>({
        resolver: zodResolver(paymentFormSchema),
        shouldFocusError: false, // фокус и скролл делаем сами, плавно
        defaultValues: {
            promoCode: "",
            marketing: false,
            terms: false,
        },
    })

    return (
        <FormProvider {...methods}>
            {/* flex-col-reverse: на телефоне Rental Summary (идёт 2-м в DOM) оказывается сверху, как в Figma */}
            <form className="page-container flex flex-col-reverse gap-[32px] my-[32px] xl:flex-row xl:items-start">
                <div className="min-w-0 flex-1 flex flex-col gap-[32px]">
                    <BillingInfoSection />
                    <RentalInfoSection />
                    <ClientStripeProvider>
                        <PaymentMethodSection />
                        <Suspense>
                            <ConfirmationSection />
                        </Suspense>
                    </ClientStripeProvider>
                </div>
                <Suspense fallback={<div className="w-full xl:w-[492px] h-[546px] rounded-[10px] bg-secondary-100 p-[32px] flex flex-col gap-[24px]"></div>}>
                    {children}
                </Suspense>
            </form>
        </FormProvider>
    )
}
