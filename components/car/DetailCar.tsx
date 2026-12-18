'use client'

import Link from "next/link";
import type { Car } from "../../data/cars";
import { useFavorite } from "../providers/FavoritesProvider";
import Stars from "../ui/Stars";

interface DetailCarProps {
    car: Car;
    rating: number;
    reviewsCount: number;
}

export default function DetailCar({ car, rating, reviewsCount }: DetailCarProps) {
    const { favorites, toggleFavorite } = useFavorite();

    const isFavorite = favorites.includes(car.id);
    // Массив характеристик
    const specs = [
        { label: "Type Car", value: car.type },
        { label: "Capacity", value: car.capacity },
        { label: "Steering", value: car.transmission },
        { label: "Gasoline", value: car.fuelCapacity },
    ];

    return (
        <article className="detail-car">
            <div>
                {/* like-button */}
                <button
                    type="button"
                    aria-label="Toggle favorite"
                    aria-pressed={isFavorite}
                    onClick={() => toggleFavorite(car.id)}
                    className="absolute top-[16px] right-[16px] w-[24px] h-[24px] md:top-[24px] md:right-[24px] cursor-pointer like-btn"
                >
                    <img src={isFavorite ? "/buttons/like.svg" : "/buttons/unlike.svg"} alt="Favorite" className="w-[24px] h-[24px]" />
                </button>

                {/* title + rating */}
                <div className="flex flex-col gap-[6px] md:gap-[8px] pr-[32px]">
                    <h1 className="text-s-6 font-bold leading-[30px] tracking-[-0.03em] text-secondary-500 md:text-s-4 md:leading-[40px] md:tracking-[-0.96px]">
                        {car.name}
                    </h1>

                    <div className="flex items-center gap-[8px] h-[24px]">
                        <Stars rating={rating} />
                        <span className="text-s-10 font-medium leading-[18px] tracking-[0.28px] text-secondary-400 md:text-s-9">
                            {reviewsCount} {reviewsCount === 1 ? "Reviewer" : "Reviewers"}
                        </span>
                    </div>
                </div>

                {/* description */}
                <p className="mt-[16px] text-s-10 leading-[24px] tracking-[-0.02em] text-secondary-400 md:mt-[32px] md:text-s-6 md:leading-[40px]">
                    {car.description}
                </p>

                {/* characteristics */}
                <div className="mt-[16px] md:mt-[32px] flex flex-col border-y border-secondary-100 divide-y divide-secondary-100">
                    {specs.map((spec) => (
                        <div key={spec.label} className="detail-car-spec py-[10px] md:py-[12px]">
                            <span className="detail-car-spec-label">{spec.label}</span>
                            <span className="detail-car-spec-value">{spec.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Price + button */}
            <div className="mt-[32px] flex justify-between items-center h-[56px]">
                <div className="flex flex-col">
                    <p className="text-s-6 font-bold leading-auto text-secondary-500 md:text-[28px]">
                        ${car.pricePerDay.toFixed(2)}/ <span className="text-s-10 font-bold text-secondary-300 md:text-s-8">days</span>
                    </p>
                    {car.oldPricePerDay && (
                        <span className="text-s-10 font-bold leading-[18px] text-secondary-300 line-through md:text-s-8">
                            ${car.oldPricePerDay.toFixed(2)}
                        </span>
                    )}
                </div>

                <Link href={`/payment/${car.id}`} className="btn w-[140px] h-[56px] px-[20px] bg-primary-500 text-s-8 font-bold tracking-[-0.32px] text-white shrink-0">
                    Rent Now
                </Link>
            </div>
        </article>
    );
}