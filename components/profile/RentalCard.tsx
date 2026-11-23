import Link from "next/link"
import type { Rental } from "../../data/rentals"
import BookingStatusBadge from "../booking/BookingStatusBadge"

export default function RentalCard({ rental }: { rental: Rental }) {
    return (
        // relative нужен, чтобы ссылка ниже растянулась на всю карточку (after:absolute after:inset-0)
        <article className="booking-card relative flex flex-col gap-6 md:flex-row md:items-center md:gap-8 hover:shadow-md transition-shadow">

            {/* Слева: машина на синем фоне — так карточка не путается с карточками машин */}
            <div className="w-full md:w-[200px] h-[100px] shrink-0 rounded-[10px] bg-primary-500 flex items-center justify-center">
                <img src={`/${rental.carImage.replace(/^\//, "")}`} alt={rental.carName} className="w-[160px] max-h-[84px] h-auto object-contain" />
            </div>

            {/* Название + тип */}
            <div className="flex flex-col gap-1 md:w-[220px] shrink-0">
                <h3 className="text-s-5 font-bold leading-[36px] tracking-[-0.03em] text-secondary-500">{rental.carName}</h3>
                <span className="booking-label">{rental.carType}</span>
            </div>

            {/* Даты и статус: подписи и значения как в карточке профиля */}
            <div className="flex-1 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                    <span className="booking-label">Rental dates</span>
                    <span className="booking-value">{rental.startDate} - {rental.endDate}</span>
                </div>

                {/* Статус: заголовок на той же линии, а статус и дата под ним */}
                <div className="flex flex-col gap-1">
                    <span className="booking-label">Status</span>
                    <div className="flex flex-col items-start gap-1">
                        <BookingStatusBadge status={rental.status} />
                        <span className="booking-label">{rental.statusNote}</span>
                    </div>
                </div>
            </div>

            {/* Кнопка-ссылка. after:inset-0 делает кликабельной всю карточку */}
            <Link
                href="/booking"
                className="btn bg-primary-500 w-full md:w-[160px] h-[44px] shrink-0 text-s-8 font-semibold tracking-[-0.02em] text-white after:absolute after:inset-0"
            >
                Manage Booking
            </Link>
        </article>
    )
}