import { AlertTriangle } from "lucide-react"

interface PenaltyAlertProps {
    lateFee: number;
    lateTime?: string;
}

export default function PenaltyAlert({ lateFee, lateTime }: PenaltyAlertProps) {
    return (
        // role="alert" — скринридер сразу зачитает блок
        <div role="alert" className="flex items-start gap-4 rounded-[10px] border border-[#FF4423]/30 bg-[#FF4423]/10 p-4">
            <AlertTriangle className="w-[24px] h-[24px] shrink-0 text-[#FF4423]" aria-hidden="true" />

            <div className="flex flex-col gap-1">
                <p className="text-s-8 font-semibold leading-[150%] tracking-[-0.02em] text-[#FF4423]">
                    Late fee: ${lateFee.toFixed(2)}
                </p>
                <p className="booking-label">
                    {lateTime && `${lateTime}. `}Please return the car as soon as possible — the fee grows every hour.
                </p>
            </div>
        </div>
    )
}
