import { preload } from "react-dom"
import type { Car } from "../../data/cars"
import CarCard from "./CarCard"
import AnimatedList from "../ui/AnimatedList"

interface CarCarsGridProps {
    cars: Car[];
    className?: string
}
export default function CarCardsGrid({ cars, className = "" }: CarCarsGridProps) {
    cars.forEach((car) => preload(`/${car.image}`, { as: "image" }))

    return (
        <AnimatedList className={`car-cards-container fade-in ${className}`}>
            {cars.length === 0 && (
                <p className="col-span-full text-s-8 font-medium text-secondary-300">
                    No cars found
                </p>
            )}
            {cars.map((car) => <CarCard key={car.id} car={car} />)}
        </AnimatedList>
    )
}