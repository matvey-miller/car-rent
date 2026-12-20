'use client'

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { BookingPoint, BookingStatus } from "../../data/booking"
import { calculateTimeState, getLiveStatus, type TimeState } from "../../lib/booking-time"
import PenaltyAlert from "./PenaltyAlert"

interface RentalTimeCardProps {
    pickUpISO: string;
    dropOffISO: string;
    pickUp: BookingPoint;
    dropOff: BookingPoint;
    status: BookingStatus;
    pricePerDay: number;
}

export default function RentalTimeCard({
    pickUpISO,
    dropOffISO,
    pickUp,
    dropOff,
    status,
    pricePerDay,
}: RentalTimeCardProps) {


    const router = useRouter()

    const [timeState, setTimeState] = useState<TimeState>(() =>
        calculateTimeState(pickUpISO, dropOffISO, status, pricePerDay)
    )

    useEffect(() => {
        function tick() {
            const liveStatus = getLiveStatus(pickUpISO, dropOffISO, status)
            setTimeState(calculateTimeState(pickUpISO, dropOffISO, liveStatus, pricePerDay))

            if (liveStatus !== status) {
                router.refresh()
            }
        }

        tick()
        const interval = setInterval(tick, 15_000)

        return () => clearInterval(interval)
    }, [pickUpISO, dropOffISO, status, pricePerDay, router])

    const isOverdue = status === "overdue"

    return (
        <section className="booking-card flex flex-col gap-6">

            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="booking-card-title">Rental Time</h2>
                <span className={`text-s-6 font-bold tracking-[-0.02em] ${isOverdue ? "text-[#FF4423]" : "text-secondary-500"}`}>
                    {timeState.timeValue ? (
                        <>
                            {timeState.timePrefix}
                            <span className="text-primary-600">{timeState.timeValue}</span>
                            {timeState.timeSuffix}
                        </>
                    ) : (
                        timeState.timeLabel
                    )}
                </span>
            </div>

            <div className="flex flex-col gap-3">
                <div
                    role="progressbar"
                    aria-valuenow={timeState.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-[12px] w-full overflow-hidden rounded-full bg-secondary-100"
                >

                    <div
                        className={`h-full rounded-full transition-[width] duration-500 ease-out ${isOverdue ? "bg-[#FF4423]" : "bg-primary-500"}`}
                        style={{ width: `${timeState.progress}%` }}
                    />
                </div>

                <div className="flex justify-between gap-4">
                    <span className="booking-label">{pickUp.date}, {pickUp.time}</span>
                    <span className="booking-label text-right">{dropOff.date}, {dropOff.time}</span>
                </div>
            </div>

            {timeState.lateFee !== undefined && (
                <PenaltyAlert lateFee={timeState.lateFee} lateTime={timeState.lateTime} />
            )}

        </section>
    )
}