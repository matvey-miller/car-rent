import type { BookingStatus } from "../../data/booking"
import BookingStatusBadge from "./BookingStatusBadge"

interface BookingHeaderProps {
    id: string;
    carName: string;
    carType: string;
    carImage: string;
    status: BookingStatus;
    pickUpDate: string;
    dropOffDate: string;
}

export default function BookingHeader({
    id,
    carName,
    carType,
    carImage,
    status,
    pickUpDate,
    dropOffDate,
}: BookingHeaderProps) {
    return (
        <section className="booking-card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div className="flex items-center gap-4">
                <div className="w-[106px] h-[56px] shrink-0 rounded-[4px] bg-primary-500 flex items-center justify-center">
                   <img src={carImage} alt={carName} className="w-[84px] h-auto object-contain" />
                </div>

                <div className="flex flex-col gap-1">
                    <h1 className="text-s-5 font-bold leading-[36px] tracking-[-0.03em] text-secondary-500">{carName}</h1>
                    <span className="booking-label break-all">{carType} · #{id}</span>
                </div>
            </div>

            <div className="flex flex-col gap-2 md:items-end">
                <BookingStatusBadge status={status} />
                <p className="booking-label">{pickUpDate} — {dropOffDate}</p>
            </div>

        </section>
    )
}