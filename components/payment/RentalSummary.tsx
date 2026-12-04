'use client'

import { useState, useTransition } from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { Tag, X } from "lucide-react"
import type { Car } from "../../data/cars"
import type { PaymentFormValues } from "../../lib/validations/payment"
import { validatePromoCode } from "../../lib/actions"

const DAY_IN_MS = 1000 * 60 * 60 * 24

interface AppliedPromo {
    code: string
    discountPercent: number
}

export default function RentalSummary({ car }: { car: Car }) {
    const { setValue, control } = useFormContext<PaymentFormValues>()

    const [pickUpDate, pickUpTime, dropOffDate, dropOffTime] = useWatch({
        control,
        name: ["pickUpDate", "pickUpTime", "dropOffDate", "dropOffTime"],
    })

    const [promoInput, setPromoInput] = useState("")
    const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null)
    const [promoError, setPromoError] = useState<string | null>(null)
    const [isApplying, startTransition] = useTransition()
    const [promoWrapRef] = useAutoAnimate()
    const [rowsRef] = useAutoAnimate()

    const days = calculateDays(pickUpDate, pickUpTime, dropOffDate, dropOffTime)
    const subtotal = car.pricePerDay * days
    const discountPercent = appliedPromo?.discountPercent ?? 0
    const totalPrice = Math.round(subtotal * (1 - discountPercent / 100) * 100) / 100
    const discountAmount = Math.round((subtotal - totalPrice) * 100) / 100

    function handleApplyPromo() {
        const trimmed = promoInput.trim()
        if (!trimmed) {
            setPromoError("Please enter a promo code")
            return
        }

        // Не сбрасываем ошибку до ответа API, чтобы избежать "прыжков" высоты
        startTransition(async () => {
            try {
                const res = await validatePromoCode(trimmed)
                if (!res.valid || !res.code || !res.discountPercent) {
                    setAppliedPromo(null)
                    setValue("promoCode", "")
                    setPromoError(res.error || "Invalid promo code")
                    return
                }

                setAppliedPromo({ code: res.code, discountPercent: res.discountPercent })
                setPromoInput(res.code)
                setValue("promoCode", res.code)
                setPromoError(null) // Очищаем ошибку только при успехе
            } catch {
                setPromoError("Could not validate promo code. Please try again.")
            }
        })
    }

    function handleRemovePromo() {
        setAppliedPromo(null)
        setPromoInput("")
        setPromoError(null)
        setValue("promoCode", "")
    }

    return (
        <aside className="w-full xl:w-[492px] xl:shrink-0 rounded-[10px] bg-white p-[16px] md:p-[24px] flex flex-col gap-[24px] fade-in">
            <div className="flex flex-col gap-[4px]">
                <h2 className="text-s-8 md:text-s-6 font-bold leading-[24px] md:leading-[30px] tracking-[-0.02em] text-secondary-500">Rental Summary</h2>
                <p className="text-s-10 md:text-s-9 font-medium leading-[18px] md:leading-[21px] tracking-[-0.02em] text-secondary-300">
                    Prices may change depending on the length of the rental and the price of your rental car.
                </p>
            </div>

            <div className="flex items-center gap-[16px]">
                <div className="w-[116px] h-[80px] md:w-[132px] md:h-[108px] shrink-0 rounded-[8px] flex items-center justify-center bg-[url('/car-gallery/bg.svg')] bg-cover bg-center">
                    <img src={`/${car.image}`} alt={car.name} className="w-[78%] h-auto object-contain" />
                </div>

                <div className="flex flex-col gap-[4px] min-w-0">
                    <h3 className="text-s-6 md:text-s-4 font-bold leading-[28px] md:leading-[40px] tracking-[-0.03em] text-secondary-500 truncate">{car.name}</h3>
                    <span className="text-s-10 md:text-s-9 font-medium leading-[21px] tracking-[-0.02em] text-secondary-300">{car.type}</span>
                </div>
            </div>

            <div className="h-px w-full bg-secondary-100" />

            <div ref={rowsRef} className="flex flex-col gap-[16px] md:gap-[20px]">
                <div className="flex justify-between items-center">
                    <span className="text-s-10 md:text-s-8 font-medium tracking-[-0.02em] text-secondary-300">
                        {days > 1 ? `Subtotal (${days} days)` : "Subtotal"}
                    </span>
                    <span className="text-s-8 font-semibold tracking-[-0.02em] text-secondary-500">
                        ${subtotal.toFixed(2)}
                    </span>
                </div>

                {appliedPromo && (
                    <div className="flex justify-between items-center gap-[12px]">
                        <span className="text-s-10 md:text-s-8 font-medium tracking-[-0.02em] text-emerald-600">
                            Discount ({appliedPromo.code} -{appliedPromo.discountPercent}%)
                        </span>
                        <span className="text-s-8 font-semibold tracking-[-0.02em] text-emerald-600 shrink-0">
                            -${discountAmount.toFixed(2)}
                        </span>
                    </div>
                )}

                <div className="flex justify-between items-center">
                    <span className="text-s-10 md:text-s-8 font-medium tracking-[-0.02em] text-secondary-300">Tax</span>
                    <span className="text-s-8 font-semibold tracking-[-0.02em] text-secondary-500">$0</span>
                </div>
            </div>

            {/* Промокод: ввод, применение и сброс */}
            <div className="flex flex-col gap-[10px]">
                <div ref={promoWrapRef}>
                    {appliedPromo ? (
                        <div className="flex items-center justify-between gap-[12px] min-h-[48px] md:min-h-[56px] px-[16px] md:px-[20px] rounded-[10px] border border-emerald-200 bg-emerald-50/70">
                            <div className="flex items-center gap-[10px] min-w-0">
                                <Tag className="w-[16px] h-[16px] shrink-0 text-emerald-600" aria-hidden="true" />
                                <span className="text-s-10 md:text-s-9 font-semibold text-emerald-700 truncate">
                                    {appliedPromo.code} applied (-{appliedPromo.discountPercent}%)
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={handleRemovePromo}
                                aria-label="Remove promo code"
                                className="inline-flex items-center gap-[4px] shrink-0 text-s-10 md:text-s-9 font-semibold text-secondary-400 hover:text-[#FF4423] cursor-pointer transition-colors"
                            >
                                <X className="w-[14px] h-[14px]" aria-hidden="true" />
                                Remove
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between h-[48px] md:h-[56px] px-[16px] md:px-[24px] rounded-[10px] bg-bg-color gap-[12px]">
                            <input
                                type="text"
                                value={promoInput}
                                onChange={(e) => {
                                    setPromoInput(e.target.value)
                                    if (promoError) setPromoError(null)
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault()
                                        handleApplyPromo()
                                    }
                                }}
                                placeholder="Apply promo code"
                                disabled={isApplying}
                                aria-label="Promo code"
                                className="min-w-0 flex-1 bg-transparent outline-none text-s-10 md:text-s-9 font-medium text-secondary-500 placeholder:text-secondary-300 uppercase"
                            />
                            <button
                                type="button"
                                onClick={handleApplyPromo}
                                disabled={isApplying}
                                className="shrink-0 text-s-10 md:text-s-8 font-semibold tracking-[-0.02em] text-secondary-500 hover:text-primary-500 cursor-pointer disabled:opacity-50 transition-colors"
                            >
                                {isApplying ? "Applying..." : "Apply now"}
                            </button>
                        </div>
                    )}
                </div>

                {promoError && (
                    <span role="alert" className="text-s-10 font-medium text-[#FF4423] fade-in">
                        {promoError}
                    </span>
                )}
            </div>

            <div className="flex justify-between items-center gap-[16px]">
                <div className="flex flex-col gap-[4px] min-w-0">
                    <span className="text-s-8 md:text-s-6 font-bold tracking-[-0.02em] text-secondary-500">Total Rental Price</span>
                    <span className="text-s-10 md:text-s-9 font-medium tracking-[-0.02em] text-secondary-300">
                        <span className="md:hidden">Overall price rental</span>
                        <span className="hidden md:inline">Overall price and includes rental discount</span>
                    </span>
                </div>
                <span key={totalPrice} className="value-pulse text-s-6 md:text-s-4 font-bold tracking-[-0.03em] text-secondary-500 shrink-0">
                    ${totalPrice.toFixed(2)}
                </span>
            </div>
        </aside>
    )
}

export function calculateDays(
    pickUpDate?: string,
    pickUpTime?: string,
    dropOffDate?: string,
    dropOffTime?: string
): number {
    if (!pickUpDate || !dropOffDate) return 1

    const startMs = new Date(`${pickUpDate}T${pickUpTime || "00:00"}`).getTime()
    const endMs = new Date(`${dropOffDate}T${dropOffTime || "00:00"}`).getTime()

    if (isNaN(startMs) || isNaN(endMs) || endMs <= startMs) return 1

    return Math.max(1, Math.ceil((endMs - startMs) / DAY_IN_MS))
}