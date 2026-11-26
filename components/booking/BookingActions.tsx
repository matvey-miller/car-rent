'use client'

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { CalendarPlus, FileDown, Share2, XCircle } from "lucide-react"
import type { BookingStatus } from "../../data/booking"
import CancelBookingModal from "./CancelBookingModal"
import { cancelBooking } from "../../lib/actions"


interface BookingActionsProps {
    status: BookingStatus;
    rentalId: string;
}

export default function BookingActions({ status, rentalId }: BookingActionsProps) {
    const router = useRouter()
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)

    function handleConfirmCancel() {
        setError(null)

        startTransition(async () => {
            try {
                await cancelBooking(rentalId)
                router.replace("/profile")
            } catch (err: any) {
                setError(err.message || "Could not cancel booking. Please try again.")
                setIsModalOpen(false)
            }
        })
    }

    return (
        <section className="booking-card flex flex-col gap-6">
            <h2 className="booking-card-title">Actions</h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {status !== "cancelled" && 
                <>
                    <button type="button" className="btn booking-btn bg-primary-500 text-white sm:col-span-2 lg:col-span-1">
                        <CalendarPlus className="w-[20px] h-[20px]" aria-hidden="true" />
                        Extend Rental
                    </button>

                    <a
                        href={`/api/rentals/${rentalId}/invoice`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn booking-btn border border-primary-500 text-primary-500"
                    >
                        <FileDown className="w-[20px] h-[20px]" aria-hidden="true" />
                        Download Invoice
                    </a>
                </>
                
                }
                
                

                <button type="button" className="btn booking-btn border border-secondary-200 text-secondary-400">
                    <Share2 className="w-[20px] h-[20px]" aria-hidden="true" />
                    Share Info
                </button>
            </div>

            {status === "upcoming" && (
                <>
                    <div className="h-px w-full bg-secondary-100" />

                    {error && (
                        <p role="alert" className="text-s-9 font-semibold text-[#FF4423]">
                            {error}
                        </p>
                    )}

                    {/* опасное действие: отделено линией и покрашено в красный outlined */}
                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="btn booking-btn border border-[#FF4423] text-[#FF4423]"
                    >
                        <XCircle className="w-[20px] h-[20px]" aria-hidden="true" />
                        Cancel Booking
                    </button>

                    <CancelBookingModal
                        isOpen={isModalOpen}
                        isPending={isPending}
                        onClose={() => setIsModalOpen(false)}
                        onConfirm={handleConfirmCancel}
                    />
                </>
            )}
        </section>
    )
}