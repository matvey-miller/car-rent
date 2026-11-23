import type { Booking } from "../../data/booking"
import BookingStatusBadge from "./BookingStatusBadge"

export default function BookingHeader({ booking }: { booking: Booking }) {
    return (
        <section className="booking-card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div className="flex items-center gap-4">
                <div className="w-[106px] h-[56px] shrink-0 rounded-[4px] bg-primary-500 flex items-center justify-center">
                   <img src={booking.carImage} alt={booking.carName} className="w-[84px] h-auto object-contain" />
                </div>

                <div className="flex flex-col gap-1">
                    <h1 className="text-s-5 font-bold leading-[36px] tracking-[-0.03em] text-secondary-500">{booking.carName}</h1>
                    <span className="booking-label">{booking.carType} · #{booking.id}</span>
                </div>
            </div>

            <div className="flex flex-col gap-2 md:items-end">
                <BookingStatusBadge status={booking.status} />
                <p className="booking-label">{booking.pickUp.date} — {booking.dropOff.date}</p>
            </div>

        </section>
    )
}
