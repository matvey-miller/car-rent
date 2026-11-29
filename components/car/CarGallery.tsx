'use client'

import { useState } from "react"
import Image from "next/image"
import type { Car } from "../../data/cars"
import Advertisement from "../advertisment/Advertisement"

export default function CarGallery({ car }: { car: Car }) {
    const [selected, setSelected] = useState(0)
    const carSrc = `/${car.image}`

    return (
        <div className="flex flex-col min-[600px]:flex-row xl:flex-col justify-between gap-[16px] md:gap-[24px] w-full xl:w-[440px] 2xl:w-[492px] xl:shrink-0">
            {/* Единый контейнер: все слайды предзагружены в DOM, переключение мгновенное без промежуточной прозрачности */}
            <div className="relative w-full aspect-[492/360] min-h-[232px] min-[600px]:aspect-auto min-[600px]:flex-1 min-[600px]:min-w-0 min-[600px]:h-[320px] sm:h-[360px] md:h-[400px] xl:flex-none xl:h-[360px] rounded-[10px] overflow-hidden">
                {/* Слайд 0: Рекламный баннер */}
                <div
                    aria-hidden={selected !== 0}
                    className={`absolute inset-0 ${
                        selected === 0 ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"
                    }`}
                >
                    <Advertisement number={3} carSrc={carSrc} />
                </div>

                {/* Слайды 1..N: Фотографии машины (заранее декодированы в памяти браузера) */}
                {car.gallery.map((photo, index) => {
                    const slideIndex = index + 1;
                    const isActive = selected === slideIndex;

                    return (
                        <div
                            key={photo}
                            aria-hidden={!isActive}
                            className={`absolute inset-0 ${
                                isActive ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"
                            }`}
                        >
                            <Image
                                src={photo}
                                alt={`${car.name} photo ${slideIndex}`}
                                fill
                                priority
                                decoding="sync"
                                sizes="(max-width: 1279px) 100vw, 492px"
                                className="object-cover"
                            />
                        </div>
                    )
                })}
            </div>

            {/* Миниатюры: снизу (<600px), столбиком справа (600px-1279px), снизу (1280px+) */}
            <div className="flex flex-row min-[600px]:flex-col xl:flex-row justify-between gap-[16px] md:gap-[20px] 2xl:gap-[24px] w-full min-[600px]:w-[132px] sm:w-[148px] md:w-[168px] xl:w-full shrink-0">
                {/* 1. Первая миниатюра (Превью баннера) */}
                <button
                    type="button"
                    aria-label="View car banner"
                    aria-current={selected === 0}
                    onClick={() => setSelected(0)}
                    className={`gallery-thumb ${selected === 0 ? "gallery-thumb-active" : ""}`}
                >
                    <div className="w-full h-full rounded-[8px] flex items-center justify-center bg-[url('/car-gallery/bg.svg')] bg-cover bg-center">
                        <Image 
                            src={carSrc} 
                            alt="" 
                            width={115} 
                            height={36}
                            className="w-[78%] h-auto object-contain" 
                        />
                    </div>
                </button>

                {/* 2. Фотографии из галереи */}
                {car.gallery.map((photo, index) => {
                    const slideIndex = index + 1;
                    const isActive = selected === slideIndex;

                    return (
                        <button
                            key={photo}
                            type="button"
                            aria-label={`View car photo ${slideIndex}`}
                            aria-current={isActive}
                            onClick={() => setSelected(slideIndex)}
                            className={`gallery-thumb ${isActive ? "gallery-thumb-active" : ""}`}
                        >
                            <div className="relative w-full h-full rounded-[8px] overflow-hidden">
                                <Image
                                    src={photo}
                                    alt=""
                                    fill
                                    sizes="168px"
                                    className="object-cover"
                                />
                            </div>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}