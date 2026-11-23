import { CalendarPlus, FileDown, Share2, XCircle } from "lucide-react"

export default function BookingActions() {
    return (
        <section className="booking-card flex flex-col gap-6">
            <h2 className="booking-card-title">Actions</h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <button type="button" className="btn booking-btn bg-primary-500 text-white sm:col-span-2 lg:col-span-1">
                    <CalendarPlus className="w-[20px] h-[20px]" aria-hidden="true" />
                    Extend Rental
                </button>

                <button type="button" className="btn booking-btn border border-primary-500 text-primary-500">
                    <FileDown className="w-[20px] h-[20px]" aria-hidden="true" />
                    Download Invoice
                </button>

                <button type="button" className="btn booking-btn border border-secondary-200 text-secondary-400">
                    <Share2 className="w-[20px] h-[20px]" aria-hidden="true" />
                    Share Info
                </button>
            </div>

            <div className="h-px w-full bg-secondary-100" />

            {/* опасное действие: отделено линией и покрашено в красный outlined */}
            <button type="button" className="btn booking-btn border border-[#FF4423] text-[#FF4423]">
                <XCircle className="w-[20px] h-[20px]" aria-hidden="true" />
                Cancel Booking
            </button>
        </section>
    )
}
