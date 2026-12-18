'use client'
import PaymentSection from "./PaymentSection"
import PaymentSuccessModal from "./PaymentSuccessModal"
import { useStripe, useElements, CardNumberElement } from "@stripe/react-stripe-js"
import { useRouter, useParams } from "next/navigation"
import { useState, useTransition } from "react"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { rentCar, RentCarDTO, createPaymentIntent } from "../../lib/actions"
import { PaymentFormValues } from "../../lib/validations/payment"
import { useFormContext, type FieldErrors } from "react-hook-form"
import { scrollToElement } from "../../lib/scroll"

export default function ConfirmationSection() {
    const router = useRouter()
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [createdRentalId, setCreatedRentalId] = useState<string | null>(null)
    const stripe = useStripe()
    const elements = useElements()
    const params = useParams<{ id: string }>()
    const [isPending, startTransition] = useTransition()
    const { register, handleSubmit, reset, formState: { errors } } = useFormContext<PaymentFormValues>()
    const [termsWrapRef] = useAutoAnimate()
    const { id } = params

    function onInvalid(fieldErrors: FieldErrors<PaymentFormValues>) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
            const fields = Object.keys(fieldErrors)
                .map((name) => document.getElementById(name))
                .filter((el): el is HTMLElement => el !== null)

            const first = fields.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0]
            if (!first) return

            if (first.id !== "terms") {
                scrollToElement(first)
            }
            first.focus({ preventScroll: true })
        }))
    }

    async function onSubmit(data: PaymentFormValues) {
        if (!stripe || !elements || !id) return

        setSubmitError(null)

        startTransition(async () => {
            try {
                const dateValidationObject = {
                    carId: id,
                    currentPUD: `${data.pickUpDate}T${data.pickUpTime}`,
                    currentDOD: `${data.dropOffDate}T${data.dropOffTime}`,
                    pickUpLocation: data.pickUpLocation,
                    dropOffLocation: data.dropOffLocation,
                    promoCode: data.promoCode?.trim() || undefined,
                }
                const clientSecret = await createPaymentIntent(dateValidationObject)
                if (!clientSecret) {
                    throw new Error("Could not initialize payment")
                }

                const card = elements.getElement(CardNumberElement)

                const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                    payment_method: { card: card! }
                })

                if (error || !paymentIntent) {
                    throw new Error(error?.message || "Stripe payment failed")
                }

                const contractInfo: RentCarDTO = {
                    carId: id,
                    paymentIntentId: paymentIntent.id,
                    formData: data,
                }

                const rentalId = await rentCar(contractInfo)

                reset()
                elements.getElement(CardNumberElement)?.clear()
                setCreatedRentalId(rentalId)
            } catch (err: any) {
                setSubmitError(err.message || "Something went wrong. Please try again.")
            }
        })
    }

    function handleModalContinue() {
        if (!createdRentalId) return
        router.replace(`/profile?highlight=${encodeURIComponent(createdRentalId)}`)
    }

    return (
        <>
            <PaymentSection title="Confirmation" text="We are getting to the end. Just few clicks and your rental is ready!">
                <div className="flex flex-col gap-[16px] md:gap-[24px]">
                    <label className="flex items-center gap-[16px] md:gap-[20px] min-h-[56px] py-[12px] px-[16px] md:px-[32px] rounded-[10px] bg-bg-color cursor-pointer">
                        <input type="checkbox" {...register("marketing")} className="filter-checkbox" />
                        <span className="text-s-10 md:text-s-8 font-medium md:font-semibold tracking-[-0.02em] text-secondary-500">
                            I agree with sending Marketing and newsletter emails. No spam, promised!
                        </span>
                    </label>

                    <div ref={termsWrapRef} className="flex flex-col gap-[8px]">
                        <label
                            className={`flex items-center gap-[16px] md:gap-[20px] min-h-[56px] py-[12px] px-[16px] md:px-[32px] rounded-[10px] bg-bg-color cursor-pointer border transition-colors ${
                                errors.terms ? "border-[#FF4423]" : "border-transparent"
                            }`}
                        >
                            <input
                                id="terms"
                                type="checkbox"
                                {...register("terms")}
                                aria-invalid={Boolean(errors.terms)}
                                className="filter-checkbox"
                            />
                            <span className="text-s-10 md:text-s-8 font-medium md:font-semibold tracking-[-0.02em] text-secondary-500">
                                I agree with our terms and conditions and privacy policy.
                            </span>
                        </label>

                        {errors.terms?.message && (
                            <span role="alert" className="text-s-10 font-medium text-red-500">
                                {errors.terms.message}
                            </span>
                        )}
                    </div>
                </div>

                {submitError && (
                    <div role="alert" className="text-s-8 font-semibold text-red-500">
                        {submitError}
                    </div>
                )}

                <button
                    onClick={handleSubmit(onSubmit, onInvalid)}
                    disabled={isPending || Boolean(createdRentalId)}
                    type="button"
                    className="btn w-[140px] h-[56px] rounded-[10px] bg-primary-500 text-s-8 font-bold tracking-[-0.32px] text-white disabled:opacity-60 cursor-pointer"
                >
                    {isPending ? <span>Loading...</span> : <span>Rent Now</span>}
                </button>

                <div className="flex flex-col gap-[16px]">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="text-secondary-500">
                        <path d="M16 3.5 5.5 7.5v8.2c0 6.2 4.4 10.6 10.5 12.8 6.1-2.2 10.5-6.6 10.5-12.8V7.5L16 3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                        <path d="m11.5 16 3.2 3.2 5.8-6" className="stroke-primary-500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>

                    <div className="flex flex-col gap-[8px]">
                        <p className="text-s-8 font-semibold leading-[24px] tracking-[-0.02em] text-secondary-500">All your data are safe</p>
                        <p className="text-s-10 md:text-s-9 font-medium leading-[18px] md:leading-[21px] tracking-[-0.02em] text-secondary-300">We are using the most advanced security to provide you the best experience ever.</p>
                    </div>
                </div>
            </PaymentSection>

            <PaymentSuccessModal
                isOpen={Boolean(createdRentalId)}
                onContinue={handleModalContinue}
            />
        </>
    )
}