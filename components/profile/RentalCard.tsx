import Link from "next/link"
import type { Rental } from "../../data/rentals"
import BookingStatusBadge from "../booking/BookingStatusBadge"

export default function RentalCard({ rental }: { rental: Rental }) {
    return (
        <Link
            href={`/my-rentals/${rental.id}`}
            className="booking-card group flex flex-col min-[585px]:flex-row min-[585px]:items-center gap-5 md:gap-6 lg:gap-8 hover:shadow-md transition-shadow cursor-pointer"
        >
            {/* Слева: машина */}
            <div className="w-full min-[585px]:w-[170px] md:w-[190px] lg:w-[200px] h-[110px] min-[585px]:h-[128px] min-[820px]:h-[100px] shrink-0 rounded-[10px] bg-primary-100/60 flex items-center justify-center p-3">
                <img 
                    src={`/${rental.carImage.replace(/^\//, "")}`} 
                    alt={rental.carName} 
                    className="w-[145px] lg:w-[160px] max-h-[84px] h-auto object-contain" 
                />
            </div>

            {/* items-center выравнивает короткий блок Rental dates ровно по вертикальному центру высокого блока Status */}
            <div className="flex-1 min-w-0 grid grid-cols-1 min-[360px]:grid-cols-2 min-[820px]:grid-cols-3 gap-y-4 gap-x-6 items-center">
                {/* 1. Название + тип (заголовок) */}
                <div className="flex flex-col gap-1 min-w-0 min-[360px]:col-span-2 min-[820px]:col-span-1">
                    <h3 className="text-s-6 lg:text-s-5 font-bold leading-[28px] lg:leading-[36px] tracking-[-0.03em] text-secondary-500 group-hover:text-primary-500 transition-colors truncate">
                        {rental.carName}
                    </h3>
                    <span className="booking-label">{rental.carType}</span>
                </div>

                {/* 2. Даты аренды (центрируется по вертикали относительно Status) */}
                <div className="flex flex-col gap-1 self-center">
                    <span className="booking-label">Rental dates</span>
                    <span className="booking-value">{rental.startDate} - {rental.endDate}</span>
                </div>

                {/* 3. Статус (3 этажа: Status -> Badge -> Ends in...) */}
                <div className="flex flex-col gap-1 self-center">
                    <span className="booking-label">Status</span>
                    <div className="flex flex-col items-start gap-1">
                        <BookingStatusBadge status={rental.status} />
                        <span className="booking-label">{rental.statusNote}</span>
                    </div>
                </div>
            </div>

            {/* Стрелочка перехода */}
            <div className="hidden min-[585px]:flex items-center justify-center w-8 h-8 text-secondary-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all shrink-0">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6"/>
                </svg>
            </div>
        </Link>
    )
}