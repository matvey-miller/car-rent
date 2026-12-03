'use client'

import type { CSSProperties } from "react"
import type { Car } from "../../data/cars"
import Link from "next/link"
import { useFavorite } from "../providers/FavoritesProvider"

interface CarCardProps {
    car: Car;
}

export default function CarCard({ car }: CarCardProps) {
    const { favorites, toggleFavorite } = useFavorite();

    const isFavorite = favorites?.includes(car.id)
    return (
        // 1. ДОБАВЛЕН класс relative сюда, чтобы растянутая ссылка знала свои границы
        <article className="car-card card-lift relative">

            <div className="car-card-head">
                <div className="flex flex-col gap-[4px]">
                    {/* 2. Эта ссылка благодаря after:absolute after:inset-0 теперь физически покрывает весь <article> */}
                    <Link
                        href={`/car-details/${car.id}`}
                        className="h-[24px] text-s-8 font-bold leading-[24px] tracking-[-0.03em] text-secondary-500 after:absolute after:inset-0 after:z-[1] md:text-s-6"
                    >
                        {car.name}
                    </Link>
                    <span className="h-[20px] text-s-10 font-bold leading-[18px] tracking-[-0.02em] text-secondary-300 md:text-s-9 md:leading-[21px]">{car.type}</span>
                </div>

                <button
                    onClick={() => toggleFavorite(car.id)}
                    // 3. relative и z-10 поднимают эту кнопку НАД невидимой растянутой ссылкой
                    className="self-start relative z-10 cursor-pointer like-btn"
                    aria-pressed={isFavorite}
                    aria-label="Toggle favorite">
                    <img
                        src={isFavorite ? "/buttons/like.svg" : "/buttons/unlike.svg"}
                        alt=""
                        className="car-card-heart"
                    />
                </button>
            </div>

            <div className="car-card-image-box">
                <img
                    src={`/${car.image}`}
                    alt={car.name}
                    loading="eager"
                    decoding="sync"
                    style={{ "--w": `${car.imageWidth}px`, "--h": `${car.imageHeight}px` } as CSSProperties}
                    className="car-card-image"
                />
            </div>

            <div className="car-card-specs">
                <div className="car-card-spec">
                    <img src="/car-card/gas-station.svg" alt="" className="car-card-icon" />
                    <span>{car.fuelCapacity}</span>
                </div>
                <div className="car-card-spec car-card-spec-transmission">
                    <img src="/car-card/wheel.svg" alt="" className="car-card-icon" />
                    <span>{car.transmission}</span>
                </div>
                <div className="car-card-spec">
                    <img src="/car-card/people.svg" alt="" className="car-card-icon" />
                    <span>{car.capacity}</span>
                </div>
            </div>

            <div className="car-card-bottom">
                <div className="flex flex-col justify-center gap-[4px] md:h-[44px]">
                    <p className="text-s-8 font-bold leading-[24px] text-secondary-500 md:text-s-6 md:leading-[25.2px]">
                        ${car.pricePerDay.toFixed(2)}/ <span className="text-s-10 font-medium text-secondary-300 md:text-s-9">day</span>
                    </p>
                    {car.oldPricePerDay && (
                        <p className="text-s-10 font-bold leading-[15px] text-secondary-300 line-through md:text-s-9">
                            ${car.oldPricePerDay.toFixed(2)}
                        </p>
                    )}
                </div>
                {/* 4. Здесь тоже есть relative z-10, поэтому отдельная кнопка аренды будет кликаться сама по себе */}
                <Link href={`/car-details/${car.id}`} className="btn bg-primary-500 w-[100px] h-[36px] px-[12px] text-s-10 font-semibold tracking-[-0.02em] text-white relative z-10 md:w-[116px] md:h-[44px] md:px-[20px] md:text-s-8">
                    <span className="md:hidden">Rental Now</span>
                    <span className="hidden min-w-[76px] md:inline ">Rent Now</span>
                </Link>
            </div>

        </article>
    )
}