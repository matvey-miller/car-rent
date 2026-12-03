import { CheckCircle2, Fuel, Gauge } from "lucide-react"
import Image from "next/image"
import type { BookingStatus } from "../../data/booking"

interface ImportantInfoProps {
    fuelPolicy: string;
    mileageLimit: string;
    pin: string;
    qr: string;
    status: BookingStatus;
}

export default function ImportantInfo({
    fuelPolicy,
    mileageLimit,
    pin,
    qr,
    status,
}: ImportantInfoProps) {
    const rows = [
        { icon: Fuel, label: "Fuel policy", value: fuelPolicy },
        { icon: Gauge, label: "Mileage limit", value: mileageLimit },
    ]

    const isAccessActive = status === "upcoming" || status === "active"

    return (
        <section className="booking-card flex flex-col gap-6">
            <h2 className="booking-card-title">Important Information</h2>

            <div className="flex flex-col gap-4">
                {rows.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center justify-between gap-4 min-h-[28px]">
                        <div className="flex items-center gap-2 text-secondary-300">
                            <Icon className="w-[24px] h-[24px] shrink-0" aria-hidden="true" />
                            <span className="booking-label">{label}</span>
                        </div>
                        <span className="booking-value text-right">{value}</span>
                    </div>
                ))}
            </div>

            <div className="h-px w-full bg-secondary-100" />

            {isAccessActive ? (
                <div className="flex items-center gap-4">
                    <div className="w-[88px] h-[88px] sm:w-[96px] sm:h-[96px] shrink-0 p-[8px] rounded-[10px] border border-secondary-100 bg-white flex items-center justify-center">
                        <Image
                            src={qr}
                            width={80}
                            height={80}
                            alt="Booking verification QR code"
                            className="w-full h-full object-contain"
                        />
                    </div>

                    <div className="flex flex-col gap-1 min-w-0">
                        <span className="booking-label">Key pick-up PIN</span>
                        <span className="text-s-4 sm:text-s-2 font-bold leading-[1.2] tracking-[0.2em] sm:tracking-[0.3em] text-secondary-500">
                            {pin}
                        </span>
                    </div>
                </div>
            ) : (
                <div className="p-4 rounded-[10px] bg-bg-color flex items-center gap-3">
                    <CheckCircle2 className="w-[24px] h-[24px] shrink-0 text-secondary-400" aria-hidden="true" />
                    <div className="flex flex-col">
                        <span className="booking-value">Rental Completed</span>
                        <span className="booking-label">Key terminal PIN and QR access have expired.</span>
                    </div>
                </div>
            )}
        </section>
    )
}