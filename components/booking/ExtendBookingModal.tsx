'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { CalendarPlus, ChevronLeft, ChevronRight, Lock, X } from "lucide-react"
import { loadStripe } from "@stripe/stripe-js"
import {
    CardCvcElement,
    CardExpiryElement,
    CardNumberElement,
    Elements,
    useElements,
    useStripe,
} from "@stripe/react-stripe-js"
import { createExtensionPaymentIntent, extendBooking } from "../../lib/actions"

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string)

interface ExtendBookingModalProps {
    isOpen: boolean;
    rentalId: string;
    pickUpISO: string;
    dropOffISO: string;
    pricePerDay: number;
    onClose: () => void;
}

const STRIPE_ELEMENT_OPTIONS = {
    style: {
        base: {
            fontSize: "14px",
            fontWeight: "500",
            color: "#1A202C",
            fontFamily: "inherit",
            "::placeholder": { color: "#90A3BF" },
        },
        invalid: { color: "#FF4423" },
    },
}

export default function ExtendBookingModal(props: ExtendBookingModalProps) {
    useEffect(() => {
        if (!props.isOpen) return

        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        return () => {
            document.body.style.overflow = originalOverflow
        }
    }, [props.isOpen])

    return (
        <Elements key="extend-modal" stripe={stripePromise}>
            <AnimatePresence>
                {props.isOpen && (
                        <ExtendBookingModalContent {...props} />
                )}
            </AnimatePresence>
        </Elements>
    )
}

function ExtendBookingModalContent({
    rentalId,
    pickUpISO,
    dropOffISO,
    pricePerDay,
    onClose,
}: ExtendBookingModalProps) {
    const router = useRouter()
    const stripe = useStripe()
    const elements = useElements()

    // auto-animate: плавно раздвигает форму при появлении ошибки и меняет местами значения при пересчёте
    const [formRef] = useAutoAnimate()

    // Stripe создаёт 3 iframe. Если смонтировать их в тот же кадр, что и анимацию открытия, окно «спотыкается».
    // Поэтому поля карты монтируем, когда анимация появления закончилась.
    const [isEntered, setIsEntered] = useState(false)

    const [pickUpDatePart] = pickUpISO.split("T")
    const [dropOffDatePart, dropOffTimePart = "00:00"] = dropOffISO.split("T")

    const currentDropOffDate = parseDateOnly(dropOffDatePart)

    // По умолчанию открываем месяц текущей даты возврата
    const [viewMonth, setViewMonth] = useState(
        () => new Date(currentDropOffDate.getFullYear(), currentDropOffDate.getMonth(), 1)
    )
    const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const extraDays = selectedDateStr
        ? Math.round((parseDateOnly(selectedDateStr).getTime() - currentDropOffDate.getTime()) / (1000 * 60 * 60 * 24))
        : 0
    const extraPrice = extraDays > 0 ? extraDays * pricePerDay : 0

    async function handleConfirmPayment(e: React.FormEvent) {
        e.preventDefault()
        if (!selectedDateStr || extraDays < 1 || !stripe || !elements) return

        setIsSubmitting(true)
        setError(null)

        const newDropOffISO = `${selectedDateStr}T${dropOffTimePart}`

        try {
            // 1. Создаем PaymentIntent на сервере (сервер проверяет даты и правило 5 часов)
            const { clientSecret } = await createExtensionPaymentIntent({
                rentalId,
                newDropOffDate: newDropOffISO,
            })

            if (!clientSecret) {
                throw new Error("Could not initialize payment")
            }

            const cardNumberElement = elements.getElement(CardNumberElement)
            if (!cardNumberElement) {
                throw new Error("Card field is not ready")
            }

            // 2. Списываем доплату с карты через Stripe
            const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: { card: cardNumberElement },
            })

            if (stripeError || !paymentIntent) {
                throw new Error(stripeError?.message || "Payment was declined")
            }

            // 3. Обновляем бронь в БД
            await extendBooking(rentalId, newDropOffISO, paymentIntent.id)

            router.refresh()
            onClose()
        } catch (err: any) {
            setError(err.message || "Could not extend rental. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="extend-modal-title"
            onClick={isSubmitting ? undefined : onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-secondary-900/50 backdrop-blur-[2px] p-4 overflow-y-auto"
        >
            <motion.div
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                onAnimationComplete={() => setIsEntered(true)}
                className="booking-card w-full max-w-[520px] flex flex-col gap-6 my-auto"
            >
                {/* Шапка модалки */}
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-[44px] h-[44px] rounded-[10px] bg-primary-100 flex items-center justify-center text-primary-500">
                            <CalendarPlus className="w-[22px] h-[22px]" aria-hidden="true" />
                        </div>
                        <div>
                            <h3 id="extend-modal-title" className="booking-card-title">
                                Extend Rental
                            </h3>
                            <p className="booking-label">Select a new drop-off date ({dropOffTimePart.slice(0, 5)})</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close modal"
                        className="w-[36px] h-[36px] rounded-[10px] bg-bg-color flex items-center justify-center text-secondary-400 cursor-pointer"
                    >
                        <X className="w-[18px] h-[18px]" />
                    </button>
                </div>

                {/* Кастомный календарь */}
                <CalendarGrid
                    viewMonth={viewMonth}
                    onChangeMonth={setViewMonth}
                    pickUpDateStr={pickUpDatePart}
                    currentDropOffDateStr={dropOffDatePart}
                    selectedDateStr={selectedDateStr}
                    onSelectDate={(dateStr) => {
                        setError(null)
                        setSelectedDateStr(dateStr)
                    }}
                />

                {/* Легенда календаря */}
                <div className="flex items-center justify-between text-s-10 font-medium text-secondary-400 px-1">
                    <div className="flex items-center gap-2">
                        <span className="w-[12px] h-[12px] rounded-[4px] bg-secondary-200 inline-block" />
                        <span>Current rental</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-[12px] h-[12px] rounded-[4px] bg-primary-500 inline-block" />
                        <span>Extension (+${pricePerDay}/day)</span>
                    </div>
                </div>

                {/* Высота плашки и ширина правой колонки фиксированы: меняется только текст.
                key на значении перезапускает CSS-анимацию .value-pulse при каждом изменении */}
                <div className="h-[104px] p-4 rounded-[10px] bg-bg-color flex items-center justify-between gap-4">
                    <div className="min-w-0 flex flex-col gap-1">
                        <span className="booking-label">Extension Period</span>
                        <span key={extraDays} className="booking-value value-pulse origin-left truncate">
                            {extraDays > 0 ? `+${extraDays} ${extraDays === 1 ? "day" : "days"}` : "Select a date"}
                        </span>
                        <span className="booking-label truncate">
                            {extraDays > 0 ? `until ${formatDisplayDate(selectedDateStr!)}` : "after drop-off"}
                        </span>
                    </div>
                    <div className="w-[112px] shrink-0 text-right">
                        <span className="booking-label block">Additional Total</span>
                        <span key={extraPrice} className="value-pulse origin-right block h-[32px] text-s-5 font-bold leading-[32px] tabular-nums text-primary-500">
                            ${extraPrice.toFixed(2)}
                        </span>
                    </div>
                </div>

                {/* Форма карты Stripe */}
                <form ref={formRef} onSubmit={handleConfirmPayment} className="flex flex-col gap-4">
                    <div className="payment-card-fields p-4 rounded-[10px] bg-bg-color flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <span className="payment-label">Card Details</span>
                            <span className="flex items-center gap-1 text-s-10 font-medium text-secondary-300">
                                <Lock className="w-[12px] h-[12px]" />
                                Stripe Secure
                            </span>
                        </div>

                        <div className="payment-field flex items-center">
                            {isEntered && <CardNumberElement options={STRIPE_ELEMENT_OPTIONS} className="w-full" />}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="payment-field flex items-center">
                                {isEntered && <CardExpiryElement options={STRIPE_ELEMENT_OPTIONS} className="w-full" />}
                            </div>
                            <div className="payment-field flex items-center">
                                {isEntered && <CardCvcElement options={STRIPE_ELEMENT_OPTIONS} className="w-full" />}
                            </div>
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="text-s-9 font-semibold text-[#FF4423]">
                            {error}
                        </p>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="btn booking-btn border border-secondary-200 text-secondary-400"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={extraDays < 1 || isSubmitting || !stripe}
                            className="btn booking-btn bg-primary-500 text-white disabled:opacity-50"
                        >
                            {isSubmitting ? "Processing..." : `Pay $${extraPrice.toFixed(2)} & Extend`}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    )
}

/* ==========================================================================
   Вспомогательный компонент визуального календаря (фиксированная сетка 6x7)
   ========================================================================== */

const TOTAL_GRID_CELLS = 42 // 6 недель * 7 дней = постоянная высота без скачков интерфейса

interface CalendarGridProps {
    viewMonth: Date;
    onChangeMonth: (next: Date) => void;
    pickUpDateStr: string;
    currentDropOffDateStr: string;
    selectedDateStr: string | null;
    onSelectDate: (dateStr: string) => void;
}

function CalendarGrid({
    viewMonth,
    onChangeMonth,
    pickUpDateStr,
    currentDropOffDateStr,
    selectedDateStr,
    onSelectDate,
}: CalendarGridProps) {
    const year = viewMonth.getFullYear()
    const month = viewMonth.getMonth()

    const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7 // Пн = 0 ... Вс = 6
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const trailingEmptyCount = TOTAL_GRID_CELLS - firstDayIndex - daysInMonth

    const cells: (number | null)[] = [
        ...Array.from({ length: firstDayIndex }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
        ...Array.from({ length: trailingEmptyCount }, () => null),
    ]

    const monthLabel = viewMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" })

    return (
        <div className="p-4 rounded-[10px] border border-secondary-100 flex flex-col gap-3">
            <div className="flex items-center justify-between">
                <button
                    type="button"
                    onClick={() => onChangeMonth(new Date(year, month - 1, 1))}
                    className="w-[32px] h-[32px] rounded-[8px] bg-bg-color flex items-center justify-center text-secondary-400 cursor-pointer"
                >
                    <ChevronLeft className="w-[18px] h-[18px]" />
                </button>
                <span className="text-s-8 font-semibold text-secondary-500">{monthLabel}</span>
                <button
                    type="button"
                    onClick={() => onChangeMonth(new Date(year, month + 1, 1))}
                    className="w-[32px] h-[32px] rounded-[8px] bg-bg-color flex items-center justify-center text-secondary-400 cursor-pointer"
                >
                    <ChevronRight className="w-[18px] h-[18px]" />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-s-10 font-semibold text-secondary-300">
                {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
                    <span key={d} className="py-1">
                        {d}
                    </span>
                ))}
            </div>

                <div key={monthLabel} className="grid grid-cols-7 gap-1 month-in">
                    {cells.map((day, idx) => {
                        if (!day) return <div key={`empty-${idx}`} className="h-[36px]" />

                        const dateStr = toDateString(year, month, day)
                        const isCurrentRange = dateStr >= pickUpDateStr && dateStr <= currentDropOffDateStr
                        const isCurrentDropOff = dateStr === currentDropOffDateStr
                        const isSelectable = dateStr > currentDropOffDateStr
                        const isSelectedEnd = selectedDateStr === dateStr
                        const isExtensionRange =
                            Boolean(selectedDateStr) && dateStr > currentDropOffDateStr && dateStr < selectedDateStr!

                        let cellClasses = "text-secondary-500 hover:bg-bg-color"
                        if (!isSelectable && !isCurrentRange) {
                            cellClasses = "text-secondary-200 cursor-not-allowed"
                        } else if (isCurrentDropOff) {
                            cellClasses = "bg-secondary-400 text-white font-bold cursor-not-allowed"
                        } else if (isCurrentRange) {
                            cellClasses = "bg-secondary-100 text-secondary-400 font-semibold cursor-not-allowed"
                        } else if (isSelectedEnd) {
                            cellClasses = "bg-primary-500 text-white font-bold"
                        } else if (isExtensionRange) {
                            cellClasses = "bg-primary-100 text-primary-500 font-semibold"
                        }

                        return (
                            <button
                                key={dateStr}
                                type="button"
                                disabled={!isSelectable}
                                onClick={() => onSelectDate(dateStr)}
                                className={`h-[36px] rounded-[8px] text-s-9 transition-colors flex items-center justify-center ${isSelectable ? "cursor-pointer" : ""
                                    } ${cellClasses}`}
                            >
                                {day}
                            </button>
                        )
                    })}
                </div>
        </div>
    )
}

function parseDateOnly(dateStr: string): Date {
    const [y, m, d] = dateStr.split("-").map(Number)
    return new Date(y, m - 1, d)
}

function toDateString(year: number, monthIndex: number, day: number): string {
    const m = String(monthIndex + 1).padStart(2, "0")
    const d = String(day).padStart(2, "0")
    return `${year}-${m}-${d}`
}

function formatDisplayDate(dateStr: string): string {
    return parseDateOnly(dateStr).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    })
}