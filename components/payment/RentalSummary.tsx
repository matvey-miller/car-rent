'use client'

import { useWatch } from "react-hook-form"
import type { Car } from "../../data/cars"
import type { PaymentFormValues } from "../../lib/validations/payment"

const DAY_IN_MS = 1000 * 60 * 60 * 24

export default function RentalSummary({ car }: { car: Car }) {
    const [pickUpDate, pickUpTime, dropOffDate, dropOffTime] = useWatch<PaymentFormValues>({
        name: ["pickUpDate", "pickUpTime", "dropOffDate", "dropOffTime"],
    })

    const days = calculateDays(pickUpDate, pickUpTime, dropOffDate, dropOffTime)
    const totalPrice = car.pricePerDay * days

    const rows = [
        {
            label: days > 1 ? `Subtotal (${days} days)` : "Subtotal",
            value: `$${totalPrice.toFixed(2)}`,
        },
        { label: "Tax", value: "$0" },
    ]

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

            <div className="flex flex-col gap-[16px] md:gap-[24px]">
                {rows.map((row) => (
                    <div key={row.label} className="flex justify-between items-center">
                        <span className="text-s-10 md:text-s-8 font-medium tracking-[-0.02em] text-secondary-300">{row.label}</span>
                        <span className="text-s-8 font-semibold tracking-[-0.02em] text-secondary-500">{row.value}</span>
                    </div>
                ))}
            </div>

            {/* Промокод и кнопка внутри одной плашки, как в Figma */}
            <div className="flex items-center justify-between h-[48px] md:h-[56px] px-[20px] md:px-[32px] rounded-[10px] bg-bg-color gap-[12px]">
                <input
                    type="text"
                    name="promoCode"
                    placeholder="Apply promo code"
                    className="min-w-0 flex-1 bg-transparent outline-none text-s-10 md:text-s-9 font-medium text-secondary-500 placeholder:text-secondary-300"
                />
                <button
                    type="button"
                    className="shrink-0 text-s-10 md:text-s-8 font-semibold tracking-[-0.02em] text-secondary-500 cursor-pointer"
                >
                    Apply now
                </button>
            </div>

            <div className="flex justify-between items-center gap-[16px]">
                <div className="flex flex-col gap-[4px] min-w-0">
                    <span className="text-s-8 md:text-s-6 font-bold tracking-[-0.02em] text-secondary-500">Total Rental Price</span>
                    <span className="text-s-10 md:text-s-9 font-medium tracking-[-0.02em] text-secondary-300">
                        <span className="md:hidden">Overall price rental</span>
                        <span className="hidden md:inline">Overall price and includes rental discount</span>
                    </span>
                </div>
                <span className="text-s-6 md:text-s-4 font-bold tracking-[-0.03em] text-secondary-500 shrink-0">
                    ${totalPrice.toFixed(2)}
                </span>
            </div>
        </aside>
    )
}

function calculateDays(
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