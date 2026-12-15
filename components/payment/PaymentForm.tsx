'use client'
import BillingInfoSection from "../../components/payment/BillingInfoSection"
import RentalInfoSection from "../../components/payment/RentalInfoSection"
import PaymentMethodSection from "../../components/payment/PaymentMethodSection"
import ConfirmationSection from "../../components/payment/ConfirmationSection"
import { Suspense, useRef, useState, type ReactNode } from "react"
import ClientStripeProvider from "../../components/payment/ClientStripeProvider"
import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { paymentFormSchema, PaymentFormValues } from "../../lib/validations/payment"
import { AnimatePresence, motion } from "framer-motion"
import { checkRentalDates } from "../../lib/actions"
import { useParams } from "next/navigation"

export default function PaymentForm({ children }: { children: ReactNode }) {
    const params = useParams<{ id: string }>()
    const { id } = params

    const [step, setStep] = useState(1)
    const dateError = useRef<string | null>(null)
    const [dateErrorForUi, setDateErrorForUi] = useState<string | null>(null)

    const methods = useForm<PaymentFormValues>({
        resolver: zodResolver(paymentFormSchema),
        shouldFocusError: false, // фокус и скролл делаем сами, плавно
        defaultValues: {
            promoCode: "",
            marketing: false,
            terms: false,
        },
        mode: "onChange"
    })

    const currentStepFields: (keyof PaymentFormValues)[] =
        step === 1 ? ["name", "address", "city", "phone"]
            : ["dropOffDate", "dropOffLocation", "dropOffTime", "pickUpDate", "pickUpLocation", "pickUpTime"]


    async function onContinue() {
        const isValid = await methods.trigger(currentStepFields)
        
        dateError.current = null
        setDateErrorForUi(dateError.current)

        //Проверка на intersections которая происходит на уровне БД
        if (step == 2) {

            const { pickUpDate, pickUpTime, pickUpLocation, dropOffDate, dropOffTime, dropOffLocation } = methods.getValues()

            const isDateValid = await checkRentalDates({
                carId: id,
                currentPUD: `${pickUpDate}T${pickUpTime}`,
                currentDOD: `${dropOffDate}T${dropOffTime}`,
                pickUpLocation,
                dropOffLocation,
            })

            if (!isDateValid) {
                dateError.current = "This car is already booked on this dates"
                setDateErrorForUi(dateError.current)
                return
            }

        }

        if (isValid && !dateError.current) {
            setStep((prev) => prev + 1)
        }


    }

    return (
        <FormProvider {...methods}>
            {/* flex-col-reverse: на телефоне Rental Summary (идёт 2-м в DOM) оказывается сверху, как в Figma */}
            <form className="page-container flex flex-col-reverse gap-[32px] my-[32px] xl:flex-row xl:items-start min-h-[800px]">
                <AnimatePresence mode="wait" initial={false}>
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
                                <div className="flex flex-col xl:flex-row-reverse xl:items-start gap-[32px]">
                                    <Suspense fallback={<div className="w-full xl:w-[492px] xl:shrink-0 h-[546px] rounded-[10px] bg-secondary-100 p-[32px] flex flex-col gap-[24px]"></div>}>
                                        {children} {/* Summary */}
                                    </Suspense>
                                    <div className="min-w-0 flex-1 flex flex-col gap-[32px]">
                                        <PaymentMethodSection />
                                        <Suspense>
                                            <ConfirmationSection />
                                        </Suspense>
                                    </div>
                                </div>
                            )}
                        </ClientStripeProvider>

                        <div className="flex gap-[10px]">
                            {step > 1 && (
                                <button type="button" onClick={() => setStep((prev) => prev - 1)}
                                    className="h-[48px] md:h-[56px] px-[20px] md:px-[28px] rounded-[10px] border border-secondary-100 bg-white text-s-9 md:text-s-8 font-semibold tracking-[-0.02em] text-secondary-400 hover:text-secondary-500 hover:bg-bg-color disabled:opacity-50 cursor-pointer transition-colors"
                                >
                                    Back
                                </button>
                            )}
                            {step < 3 && (
                                <div>
                                    {dateError && (
                                        <div role="alert" className="text-s-8 font-semibold text-red-500">
                                            {dateError.current}
                                        </div>
                                    )}

                                    <button type="button" onClick={onContinue}
                                        className="btn h-[48px] md:h-[56px] px-[24px] md:px-[32px] rounded-[10px] bg-primary-500 text-s-9 md:text-s-8 font-bold tracking-[-0.02em] text-white hover:opacity-90 disabled:opacity-50 cursor-pointer transition-opacity"
                                    >
                                        Continue
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </AnimatePresence>

            </form>
        </FormProvider>
    )
}
