'use client'

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { CalendarPlus, FileDown, XCircle } from "lucide-react"
import type { BookingStatus } from "../../data/booking"
import CancelBookingModal from "./CancelBookingModal"
import ExtendBookingModal from "./ExtendBookingModal"
import { cancelBooking } from "../../lib/actions"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import ShareInfoButton from "./ShareInfoButton"

const FIVE_HOURS_MS = 5 * 60 * 60 * 1000

interface BookingActionsProps {
    status: BookingStatus;
    rentalId: string;
    carName: string;
    verifyUrl: string;
    pickUpISO: string;
    dropOffISO: string;
    pricePerDay: number;
}

export default function BookingActions({
    status,
    rentalId,
    carName,
    verifyUrl,
    pickUpISO,
    dropOffISO,
    pricePerDay,
}: BookingActionsProps) {
    const router = useRouter()
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
    const [isExtendModalOpen, setIsExtendModalOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const [cancelAreaRef] = useAutoAnimate()

    // Продление доступно для upcoming и active, если до конца аренды осталось >= 5 часов
    const timeUntilDropOff = new Date(dropOffISO).getTime() - Date.now()
    const canExtend =
        (status === "upcoming" || status === "active") && timeUntilDropOff >= FIVE_HOURS_MS

   
    function handleConfirmCancel() {
        setError(null)

        startTransition(async () => {
            try {
                await cancelBooking(rentalId)
                router.replace("/profile")
            } catch (err: any) {
                setError(err.message || "Could not cancel booking. Please try again.")
                setIsCancelModalOpen(false)
            }
        })
    }

    return (
        <section className="booking-card flex flex-col gap-6">
            <h2 className="booking-card-title">Actions</h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {status !== "cancelled" && (
                    <>
                        {canExtend && (
                            <button
                                type="button"
                                onClick={() => setIsExtendModalOpen(true)}
                                className="btn booking-btn bg-primary-500 text-white sm:col-span-2 lg:col-span-1"
                            >
                                <CalendarPlus className="w-[20px] h-[20px]" aria-hidden="true" />
                                Extend Rental
                            </button>
                        )}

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
                )}

                <ShareInfoButton
                    title={`My rental: ${carName}`}
                    text={`Check out my car rental booking details (${carName}):`}
                    url={verifyUrl}
                />
            </div>

            {canExtend && (
                <ExtendBookingModal
                    isOpen={isExtendModalOpen}
                    rentalId={rentalId}
                    pickUpISO={pickUpISO}
                    dropOffISO={dropOffISO}
                    pricePerDay={pricePerDay}
                    onClose={() => setIsExtendModalOpen(false)}
                />
            )}

            {status === "upcoming" && (
                <>
                    <div ref={cancelAreaRef} className="flex flex-col gap-6">
                        <div className="h-px w-full bg-secondary-100" />

                        {error && (
                            <p role="alert" className="text-s-9 font-semibold text-[#FF4423]">
                                {error}
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={() => setIsCancelModalOpen(true)}
                            className="btn booking-btn border border-[#FF4423] text-[#FF4423]"
                        >
                            <XCircle className="w-[20px] h-[20px]" aria-hidden="true" />
                            Cancel Booking
                        </button>
                    </div>

                    <CancelBookingModal
                        isOpen={isCancelModalOpen}
                        isPending={isPending}
                        onClose={() => setIsCancelModalOpen(false)}
                        onConfirm={handleConfirmCancel}
                    />
                </>
            )}
        </section>
    )
}