'use client'
import BillingInfoSection from "../../components/payment/BillingInfoSection"
import RentalInfoSection from "../../components/payment/RentalInfoSection"
import PaymentMethodSection from "../../components/payment/PaymentMethodSection"
import ConfirmationSection from "../../components/payment/ConfirmationSection"
import { Suspense, useState, type ReactNode } from "react"
import ClientStripeProvider from "../../components/payment/ClientStripeProvider"
import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { paymentFormSchema, PaymentFormValues } from "../../lib/validations/payment"
import { AnimatePresence, motion } from "framer-motion"

export default function PaymentForm({ children }: { children: ReactNode }) {
    const [step, setStep] = useState(1)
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
            <form className="page-container flex flex-col-reverse gap-[32px] my-[32px] xl:flex-row xl:items-start min-h-[800px]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="min-w-0 flex-1 flex flex-col gap-[32px]"
                    >
                        {step === 1 && (
                            <BillingInfoSection />
                        )}
                        {step === 2 && (
                            <RentalInfoSection />
                        )}
                        <ClientStripeProvider>
                            {step === 3 && (
                                <PaymentMethodSection />
                            )}
                            {step === 4 && (
                                <Suspense fallback={<div className="w-full xl:w-[492px] h-[546px] rounded-[10px] bg-secondary-100 p-[32px] flex flex-col gap-[24px]"></div>}>
                                    {children} //Summary
                                    <ConfirmationSection />
                                </Suspense>
                            )}
                        </ClientStripeProvider>

                        <div className="flex gap-[10px]">
                            {step > 1 && (
                                <button type="button" onClick={() => setStep((prev) => prev - 1)} className="h-[48px] md:h-[56px] px-[20px] md:px-[28px] rounded-[10px] border border-secondary-100 bg-white text-s-9 md:text-s-8 font-semibold tracking-[-0.02em] text-secondary-400 hover:text-secondary-500 hover:bg-bg-color disabled:opacity-50 cursor-pointer transition-colors">Back</button>
                            )}
                            {step < 4 && (
                                <button type="button" onClick={() => setStep((prev) => prev + 1)} className="btn h-[48px] md:h-[56px] px-[24px] md:px-[32px] rounded-[10px] bg-primary-500 text-s-9 md:text-s-8 font-bold tracking-[-0.02em] text-white hover:opacity-90 disabled:opacity-50 cursor-pointer transition-opacity">Continue</button>
                            )}
                        </div>
                    </motion.div>
                </AnimatePresence>

            </form>
        </FormProvider>
    )
}
