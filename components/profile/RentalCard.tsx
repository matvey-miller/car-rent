import Link from "next/link"
import type { Rental } from "../../data/rentals"
import BookingStatusBadge from "../booking/BookingStatusBadge"

export default function RentalCard({ rental }: { rental: Rental }) {
    return (
        <Link
            href={`/my-rentals/${rental.id}`}
            className="booking-card group flex flex-col gap-6 md:flex-row md:items-center md:gap-8 hover:shadow-md transition-shadow cursor-pointer"
        >
            {/* Слева: машина на синем фоне */}
            <div className="w-full md:w-[200px] h-[100px] shrink-0 rounded-[10px] bg-primary-500 flex items-center justify-center">
                <img 
                    src={`/${rental.carImage.replace(/^\//, "")}`} 
                    alt={rental.carName} 
                    className="w-[160px] max-h-[84px] h-auto object-contain" 
                />
            </div>

            {/* 3 равные информационные колонки на всё свободное пространство */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
                {/* 1. Название + тип */}
                <div className="flex flex-col gap-1">
                    <h3 className="text-s-5 font-bold leading-[36px] tracking-[-0.03em] text-secondary-500 group-hover:text-primary-500 transition-colors">
                        {rental.carName}
                    </h3>
                    <span className="booking-label">{rental.carType}</span>
                </div>

                {/* 2. Даты аренды */}
                <div className="flex flex-col gap-1">
                    <span className="booking-label">Rental dates</span>
                    <span className="booking-value">{rental.startDate} - {rental.endDate}</span>
                </div>

                {/* 3. Статус */}
                <div className="flex flex-col gap-1">
                    <span className="booking-label">Status</span>
                    <div className="flex flex-col items-start gap-1">
                        <BookingStatusBadge status={rental.status} />
                        <span className="booking-label">{rental.statusNote}</span>
                    </div>
                </div>
            </div>

            {/* Минималистичная стрелочка вместо кнопки */}
            <div className="hidden md:flex items-center justify-center w-8 h-8 text-secondary-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all shrink-0">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6"/>
                </svg>
            </div>
        </Link>
    )
}