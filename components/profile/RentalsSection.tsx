import { Rental } from "../../data/rentals"
import RentalCard from "./RentalCard"
import { getFormattedRentals } from "../../lib/actions"

export default async function RentalsSection() {
    const rentals: Rental[] = await getFormattedRentals()

    // Если аренд нет — просто ничего не рендерим
    if (!rentals || rentals.length === 0) {
        return null
    }

    return (
        <div className="flex flex-col gap-[16px]">
            {rentals.map((rental) => (
                <RentalCard key={rental.id} rental={rental} />
            ))}
        </div>
    )
}