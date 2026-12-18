import { Rental } from "../../data/rentals"
import RentalCard from "./RentalCard"
import RentalHighlightWrapper from "./RentalHighlightWrapper"
import CarCategorySection from "../car/CarCategorySection"
import { getFormattedRentals } from "../../lib/api"

interface RentalsSectionProps {
    searchParams?: Promise<{ highlight?: string }>
}

export default async function RentalsSection({ searchParams }: RentalsSectionProps) {
    const [rentals, resolvedParams] = await Promise.all([
        getFormattedRentals(),
        searchParams ?? Promise.resolve({} as { highlight?: string }),
    ])

    if (!rentals || rentals.length === 0) {
        return null
    }

    const highlightId = resolvedParams.highlight

    const activeAndUpcoming = rentals.filter(
        (rental) => rental.status === "active" || rental.status === "upcoming"
    )

    const completed = rentals
        .filter((rental) => rental.status === "completed")
        .reverse()

    function renderCard(rental: Rental) {
        if (rental.id === highlightId) {
            return (
                <RentalHighlightWrapper key={rental.id}>
                    <RentalCard rental={rental} />
                </RentalHighlightWrapper>
            )
        }

        return <RentalCard key={rental.id} rental={rental} />
    }

    return (
        <>
            {activeAndUpcoming.length > 0 && (
                <section className="flex flex-col gap-[20px]">
                    <CarCategorySection title="Active & Upcoming Rentals" />
                    <div className="flex flex-col gap-[16px]">
                        {activeAndUpcoming.map(renderCard)}
                    </div>
                </section>
            )}

            {completed.length > 0 && (
                <section className="flex flex-col gap-[20px]">
                    <CarCategorySection title="Completed Rentals" />
                    <div className="flex flex-col gap-[16px]">
                        {completed.map(renderCard)}
                    </div>
                </section>
            )}
        </>
    )
}