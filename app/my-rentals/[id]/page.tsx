import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getBookingById } from "../../../lib/api"
import BookingHeader from "../../../components/booking/BookingHeader"
import BookingMap from "../../../components/booking/BookingMap"
import RentalTimeCard from "../../../components/booking/RentalTimeCard"
import ImportantInfo from "../../../components/booking/ImportantInfo"
import BookingActions from "../../../components/booking/BookingActions"
import BookingPageSkeleton from "../../../components/skeleton/BookingPageSkeleton"

export const metadata: Metadata = { title: "Manage Booking" }

interface BookingPageProps {
    params: Promise<{ id: string }>;
}

export default function BookingPage({ params }: BookingPageProps) {
    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-[1312px] mx-auto">
            <Suspense fallback={<BookingPageSkeleton />}>
                <BookingContent params={params} />
            </Suspense>
        </div>
    )
}

async function BookingContent({ params }: BookingPageProps) {
    const { id } = await params
    const booking = await getBookingById(id)

    if (!booking) {
        notFound()
    }

    return (
        <div className="flex flex-col gap-6 fade-in">
            <BookingHeader
                id={booking.id}
                carName={booking.carName}
                carType={booking.carType}
                carImage={booking.carImage}
                status={booking.status}
                pickUpDate={booking.pickUp.date}
                dropOffDate={booking.dropOff.date}
            />

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                <div className="flex flex-col gap-6 lg:flex-1 min-w-0">
                    <BookingMap
                        pickUp={booking.pickUp}
                        dropOff={booking.dropOff}
                    />
                    <RentalTimeCard
                        pickUpISO={booking.pickUpISO}
                        dropOffISO={booking.dropOffISO}
                        pickUp={booking.pickUp}
                        dropOff={booking.dropOff}
                        status={booking.status}
                        pricePerDay={booking.pricePerDay}
                    />
                </div>

                <div className="flex flex-col gap-6 lg:w-[420px] lg:shrink-0">
                    <ImportantInfo
                        fuelPolicy={booking.fuelPolicy}
                        mileageLimit={booking.mileageLimit}
                        pin={booking.pin}
                        qr={booking.qrCodeImage}
                        status={booking.status}
                    />
                    <BookingActions
                        status={booking.status}
                        rentalId={booking.id}
                        carName={booking.carName}
                        verifyUrl={booking.verifyUrl}
                        pickUpISO={booking.pickUpISO}
                        dropOffISO={booking.dropOffISO}
                        pricePerDay={booking.pricePerDay}
                    />
                </div>
            </div>
        </div>
    )
}

