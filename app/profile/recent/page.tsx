import type { Metadata } from "next"
import Link from "next/link"
import type { Car } from "../../../data/cars"
import CarCardsGrid from "../../../components/car/CarCardsGrid"
import StatusMessage from "../../../components/ui/StatusMessage"
import { getRecentCars } from "../../../lib/api"
import { Suspense } from "react"
import SectionLoader from "../../../components/ui/SectionLoader"

export const metadata: Metadata = { title: "Recent Cars" }

export default function RecentPage() {
    return (
        <div className="page-container flex flex-col gap-[32px] my-[32px]">
            <Suspense fallback={<SectionLoader />}>
                <AllRecentCarsSection />
            </Suspense>
        </div>
    )
}

async function AllRecentCarsSection() {
    const cars: Car[] = await getRecentCars()

    if (cars.length === 0) {
        return (
            <div className="fade-in">
                <StatusMessage title="No recent yet" text="Tap the heart on any car and it will appear here.">
                    <Link href="/category" className="btn bg-primary-500 w-[140px] h-[44px] text-s-8 font-semibold text-white">
                        Browse cars
                    </Link>
                </StatusMessage>
            </div>
        )
    }
    ////чекнуть все ли норм ине напутал ли с фэйворит пйедж
    return (
        <div className="flex flex-col gap-[32px] fade-in">
            <div className="cars-category-container">
                <h2 className="text-s-8 text-secondary-300">Recent Car</h2>
                <p className="text-s-9 font-medium text-secondary-300">
                    {cars.length} {cars.length === 1 ? "Car" : "Cars"}
                </p>
            </div>
            <CarCardsGrid cars={cars} className="car-cards-container-wide" />
        </div>
    )
}