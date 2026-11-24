import { MapPin } from "lucide-react"
import type { BookingPoint } from "../../data/booking"

interface BookingMapProps {
    pickUp: BookingPoint;
    dropOff: BookingPoint;
}

export default function BookingMap({ pickUp, dropOff }: BookingMapProps) {
    return (
        <section className="booking-card flex flex-col gap-6">
            <h2 className="booking-card-title">Rental Route</h2>

            {/* TODO: сюда монтируем Mapbox (ref на этот div) */}
            <div className="h-[220px] md:h-[300px] rounded-[10px] bg-bg-color border border-dashed border-secondary-200 flex flex-col items-center justify-center gap-2 text-secondary-300">
                <MapPin className="w-[24px] h-[24px]" aria-hidden="true" />
                <span className="text-s-9 font-medium tracking-[-0.02em]">Mapbox map will be here</span>
            </div>

            <div className="flex flex-col gap-6">
                <RoutePoint title="Pick - Up" number={1} point={pickUp} />
                <div className="h-px w-full bg-secondary-100" />
                <RoutePoint title="Drop - Off" number={2} point={dropOff} />
            </div>
        </section>
    )
}

function RoutePoint({ title, number, point }: { title: string; number: 1 | 2; point: BookingPoint }) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 h-[24px]">
                <img src={`/rental-details/circle${number}.svg`} alt="" className="w-[16px] h-[16px]" />
                <h3 className="text-s-8 font-semibold leading-[150%] tracking-[-0.02em] text-secondary-500">{title}</h3>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <PointField label="Locations" value={point.location} />
                <PointField label="Date" value={point.date} />
                <PointField label="Time" value={point.time} />
            </div>
        </div>
    )
}

function PointField({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-1">
            <span className="booking-label">{label}</span>
            <span className="booking-value">{value}</span>
        </div>
    )
}