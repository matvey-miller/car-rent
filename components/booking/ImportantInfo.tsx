import { Fuel, Gauge } from "lucide-react"
import Image from "next/image";

interface ImportantInfoProps {
    fuelPolicy: string;
    mileageLimit: string;
    pin: string;
    qr: string;
}

export default function ImportantInfo({ fuelPolicy, mileageLimit, pin, qr }: ImportantInfoProps) {
    const rows = [
        { icon: Fuel, label: "Fuel policy", value: fuelPolicy },
        { icon: Gauge, label: "Mileage limit", value: mileageLimit },
    ]

    return (
        <section className="booking-card flex flex-col gap-6">
            <h2 className="booking-card-title">Important Information</h2>

            <div className="flex flex-col gap-4">
                {rows.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center justify-between gap-4 h-[28px]">
                        <div className="flex items-center gap-2 text-secondary-300">
                            <Icon className="w-[24px] h-[24px]" aria-hidden="true" />
                            <span className="booking-label">{label}</span>
                        </div>
                        <span className="booking-value">{value}</span>
                    </div>
                ))}
            </div>

            <div className="h-px w-full bg-secondary-100" />

            {/* ключи: QR-заглушка + PIN */}
            <div className="flex items-center gap-4">
                <div className="w-[96px] h-[96px] shrink-0 p-[8px] rounded-[10px] border border-secondary-100 bg-white flex items-center justify-center">
                    <Image
                        src={qr}
                        width={80}
                        height={80}
                        alt="Booking verification QR code"
                        className="w-full h-full object-contain"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <span className="booking-label">Key pick-up PIN</span>
                    {/* tracking-[0.3em] разносит цифры, как буквы в заголовках фильтров */}
                    <span className="text-s-2 font-bold leading-[1.2] tracking-[0.3em] text-secondary-500">{pin}</span>
                </div>
            </div>
        </section>
    )
}