'use client'
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "framer-motion"
import { useParams } from "next/navigation"
import { useState, type ReactNode } from "react"
import { FormProvider, useForm } from "react-hook-form"
import BillingInfoSection from "../../components/payment/BillingInfoSection"
import ClientStripeProvider from "../../components/payment/ClientStripeProvider"
import ConfirmationSection from "../../components/payment/ConfirmationSection"
import PaymentMethodSection from "../../components/payment/PaymentMethodSection"
import RentalInfoSection from "../../components/payment/RentalInfoSection"
import { checkRentalDates } from "../../lib/actions"
import { paymentFormSchema, PaymentFormValues } from "../../lib/validations/payment"
import PaymentStepper from "./PaymentStepper"

export default function PaymentForm({ children }: { children: ReactNode }) {
    const params = useParams<{ id: string }>()
    const { id } = params

    const [isChecking, setIsChecking] = useState(false)
    const [step, setStep] = useState(1)
    const [dateError, setDateError] = useState<string | null>(null)
    const [wrapRef] = useAutoAnimate()

    const methods = useForm<PaymentFormValues>({
        resolver: zodResolver(paymentFormSchema),
        shouldFocusError: false, // фокус и скролл делаем сами, плавно
        defaultValues: {
            promoCode: "",
            marketing: false,
            terms: false,
        },
        mode: "onTouched"
    })

    const currentStepFields: (keyof PaymentFormValues)[] =
        step === 1 ? ["name", "address", "city", "phone"]
            : ["dropOffDate", "dropOffLocation", "dropOffTime", "pickUpDate", "pickUpLocation", "pickUpTime"]


    async function onContinue() {
        if (isChecking) return
        setIsChecking(true)

        setDateError(null)

        try {
            const isValid = await methods.trigger(currentStepFields)
            if (!isValid) return


            //Проверка на intersections которая происходит на уровне БД
            if (step === 2) {
                const { pickUpDate, pickUpTime, pickUpLocation, dropOffDate, dropOffTime, dropOffLocation } = methods.getValues()

                const errorMessage = await checkRentalDates({
                    carId: id,
                    currentPUD: `${pickUpDate}T${pickUpTime}`,
                    currentDOD: `${dropOffDate}T${dropOffTime}`,
                    pickUpLocation,
                    dropOffLocation,
                })

                if (errorMessage) {
                    setDateError(errorMessage)
                    return
                }
            }


            setStep((prev) => Math.min(prev + 1, 3))
            scrollUp()

        } catch {
            setDateError("Something went wrong. Please try again later")
        } finally {
            setIsChecking(false)
        }


    }


    return (
        <div className="page-container flex flex-col gap-[32px] my-[32px] md:min-h-[1150px]">
            <PaymentStepper currentStep={step} />
            <FormProvider {...methods}>
                {/* flex-col-reverse: на телефоне Rental Summary (идёт 2-м в DOM) оказывается сверху, как в Figma */}
                <form className="flex flex-col gap-[32px]">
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

                            {step === 3 && (
                                <ClientStripeProvider>
                                    <div className="flex flex-col xl:flex-row-reverse xl:items-start gap-[32px]">
                                        {children} {/* Summary */}
                                        <div className="min-w-0 flex-1 flex flex-col gap-[32px]">
                                            <PaymentMethodSection />
                                            <ConfirmationSection />
                                        </div>
                                    </div>
                                </ClientStripeProvider>
                            )}


                            <div ref={wrapRef} className="flex flex-col gap-[16px]">
                                {dateError && step === 2 && (
                                    <div role="alert" className="text-s-8 font-semibold text-red-500">
                                        {dateError}
                                    </div>
                                )}
                                <div className="flex gap-[10px]">

                                    {step > 1 && ( /* Не показывать back-button на первой странице */
                                        <button type="button" onClick={() => { setStep((prev) => Math.max(prev - 1, 1)); scrollUp(); setDateError(null) }} disabled={isChecking}
                                            className="h-[48px] md:h-[56px] px-[20px] md:px-[28px] rounded-[10px] border border-secondary-100 bg-white text-s-9 md:text-s-8 font-semibold tracking-[-0.02em] text-secondary-400 hover:text-secondary-500 hover:bg-bg-color disabled:opacity-50 cursor-pointer transition-colors"
                                        >
                                            Back
                                        </button>
                                    )}
                                    {step < 3 && ( /* Не показывать continue-button на последней странице */
                                        <button type="button" onClick={onContinue} disabled={isChecking}
                                            className="btn h-[48px] md:h-[56px] px-[24px] md:px-[32px] rounded-[10px] bg-primary-500 text-s-9 md:text-s-8 font-bold tracking-[-0.02em] text-white hover:opacity-90 disabled:opacity-50 cursor-pointer transition-opacity"
                                        >
                                            {isChecking ? "Checking..." : "Continue"}
                                        </button>
                                    )}
                                </div>
                            </div>

                        </motion.div>
                    </AnimatePresence>

                </form>
            </FormProvider>
        </div>

    )
}

function scrollUp() {
    setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" })
    }, 300)
}