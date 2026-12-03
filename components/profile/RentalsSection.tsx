import { Rental } from "../../data/rentals"
import RentalCard from "./RentalCard"
import CarCategorySection from "../car/CarCategorySection"
import { getFormattedRentals } from "../../lib/api"

export default async function RentalsSection() {
    const rentals: Rental[] = await getFormattedRentals()

    if (!rentals || rentals.length === 0) {
        return null
    }

    const activeAndUpcoming = rentals.filter(
        (rental) => rental.status === "active" || rental.status === "upcoming"
    )

    // Завершенные аренды (свежие сверху)
    const completed = rentals
        .filter((rental) => rental.status === "completed")
        .reverse()

    return (
        <>
            {activeAndUpcoming.length > 0 && (
                <section className="flex flex-col gap-[20px]">
                    <CarCategorySection title="Active & Upcoming Rentals" />
                    <div className="flex flex-col gap-[16px]">
                        {activeAndUpcoming.map((rental) => (
                            <RentalCard key={rental.id} rental={rental} />
                        ))}
                    </div>
                </section>
            )}

            {completed.length > 0 && (
                <section className="flex flex-col gap-[20px]">
                    <CarCategorySection title="Completed Rentals" />
                    <div className="flex flex-col gap-[16px]">
                        {completed.map((rental) => (
                            <RentalCard key={rental.id} rental={rental} />
                        ))}
                    </div>
                </section>
            )}
        </>
    )
}