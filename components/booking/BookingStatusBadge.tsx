import type { BookingStatus } from "../../data/booking"

const statusStyles: Record<BookingStatus, { label: string; className: string }> = {
    upcoming:  { label: "Upcoming",  className: "bg-information-100 text-information-700" },
    active:    { label: "Active",    className: "bg-emerald-100 text-emerald-700" },
    overdue:   { label: "Overdue",   className: "bg-[#FF4423]/10 text-[#FF4423]" },
    completed: { label: "Completed", className: "bg-secondary-100 text-secondary-400" },
    cancelled: { label: "Cancelled", className: "bg-secondary-100 text-secondary-300" },
}

export default function BookingStatusBadge({ status }: { status: BookingStatus }) {
    const { label, className } = statusStyles[status]

    return (
        <span className={`inline-flex items-center gap-2 h-[28px] px-4 rounded-[4px] text-s-9 font-bold tracking-[-0.02em] ${className}`}>
            {/* точка берёт цвет текста badge через currentColor */}
            <span className="w-2 h-2 rounded-full bg-current" aria-hidden="true" />
            {label}
        </span>
    )
}
