import type { Metadata } from "next"
import { Suspense } from "react"
import { bookingStatuses, getMockBooking } from "../../data/booking"
import BookingHeader from "../../components/booking/BookingHeader"
import BookingMap from "../../components/booking/BookingMap"
import RentalTimeCard from "../../components/booking/RentalTimeCard"
import ImportantInfo from "../../components/booking/ImportantInfo"
import BookingActions from "../../components/booking/BookingActions"

export const metadata: Metadata = { title: "Manage Booking" }

interface BookingPageProps {
    searchParams: Promise<{ status?: string }>;
}

// 1. Главный компонент. Только обертка и Suspense.
export default function BookingPage({ searchParams }: BookingPageProps) {
    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-[1312px] mx-auto">
            <Suspense fallback={<BookingPageSkeleton />}>
                <BookingContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}

// 2. Асинхронный контент. Грузится весь разом.
async function BookingContent({ searchParams }: BookingPageProps) {
    const { status } = await searchParams
    const currentStatus = bookingStatuses.find((s) => s === status) ?? "active"
    const booking = getMockBooking(currentStatus)

    return (
        <div className="flex flex-col gap-6 fade-in">
            <BookingHeader booking={booking} />

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                <div className="flex flex-col gap-6 lg:flex-1 min-w-0">
                    <BookingMap booking={booking} />
                    <RentalTimeCard booking={booking} />
                </div>

                <div className="flex flex-col gap-6 lg:w-[420px] lg:shrink-0">
                    <ImportantInfo booking={booking} />
                    <BookingActions />
                </div>
            </div>
        </div>
    )
}

// 3. Красивый скелетон всей страницы. Никаких скачков верстки.
function BookingPageSkeleton() {
    return (
        <div className="flex flex-col gap-6" aria-hidden="true">
            {/* Скелетон Header */}
            <div className="h-[109px] w-full skeleton rounded-[10px]" />

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                {/* Левая колонка */}
                <div className="flex flex-col gap-6 lg:flex-1 min-w-0 w-full">
                    <div className="h-[639px] w-full skeleton rounded-[10px]" />
                    <div className="h-[147px] w-full skeleton rounded-[10px]" />
                </div>

                {/* Правая колонка */}
                <div className="flex flex-col gap-6 lg:w-[420px] lg:shrink-0 w-full">
                    <div className="h-[319px] w-full skeleton rounded-[10px]" />
                    <div className="h-[351] w-full skeleton rounded-[10px]" />
                </div>
            </div>
        </div>
    )
}