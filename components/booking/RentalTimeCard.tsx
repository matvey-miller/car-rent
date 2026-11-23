import type { Booking } from "../../data/booking"
import PenaltyAlert from "./PenaltyAlert"

export default function RentalTimeCard({ booking }: { booking: Booking }) {
    const isOverdue = booking.status === "overdue"

    return (
        <section className="booking-card flex flex-col gap-6">

            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="booking-card-title">Rental Time</h2>
                <span className={`text-s-6 font-bold tracking-[-0.02em] ${isOverdue ? "text-[#FF4423]" : "text-secondary-500"}`}>
                    {booking.timeLabel}
                </span>
            </div>

            <div className="flex flex-col gap-3">
                <div
                    role="progressbar"
                    aria-valuenow={booking.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-[12px] w-full overflow-hidden rounded-full bg-secondary-100"
                >
                    {/* ширина зависит от данных, поэтому inline style, а не класс */}
                    <div
                        className={`h-full rounded-full ${isOverdue ? "bg-[#FF4423]" : "bg-primary-500"}`}
                        style={{ width: `${booking.progress}%` }}
                    />
                </div>

                <div className="flex justify-between gap-4">
                    <span className="booking-label">{booking.pickUp.date}, {booking.pickUp.time}</span>
                    <span className="booking-label text-right">{booking.dropOff.date}, {booking.dropOff.time}</span>
                </div>
            </div>

            {booking.lateFee !== undefined && (
                <PenaltyAlert lateFee={booking.lateFee} lateTime={booking.lateTime} />
            )}

        </section>
    )
}
