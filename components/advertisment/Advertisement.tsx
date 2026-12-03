'use client'

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

type AdvertisementProps = {
  number: 1 | 2 | 3;
  carSrc?: string;
};

interface AdData {
  title: string;
  text: string;
  carSrc?: string;
  carWidth: number;
  carHeight: number;
  carClass: string;
  buttonClass?: string;
}


const ads: Record<number, AdData> = {
  1: {
    title: "The Best Platform for Car Rental",
    text: "Ease of doing a car rental safely and reliably. Of course at a low price.",
    carSrc: "/cars/car1adv.png",
    carWidth: 406,
    carHeight: 116,
    carClass:
      "bottom-[10px] left-0 right-0 mx-auto w-[240px] min-[480px]:w-[280px] min-[480px]:translate-x-[20px] sm:bottom-[14px] sm:w-[350px] sm:translate-x-[36px] md:w-[410px] md:translate-x-[48px] lg:bottom-[14px] lg:w-[330px] lg:translate-x-[16px] xl:w-[380px] 2xl:translate-x-0 2xl:left-auto 2xl:mx-0 2xl:bottom-[10px] 2xl:right-[97px] 2xl:w-[406px] h-auto",
    buttonClass: "bg-primary-500",
  },
  2: {
    title: "Easy way to rent a car at a low price",
    text: "Providing cheap car rental services and safe and comfortable facilities.",
    carSrc: "/cars/car2adv.png",
    carWidth: 340,
    carHeight: 108,
    carClass:
      "bottom-[16px] left-0 right-0 mx-auto w-[280px] translate-x-[16px] xl:w-[320px] 2xl:translate-x-0 2xl:left-auto 2xl:mx-0 2xl:bottom-[20px] 2xl:right-[113px] 2xl:w-[340px] h-auto",
    buttonClass: "bg-information-500",
  },
  3: {
    title: "Sports car with the best design and acceleration",
    text: "Safety and comfort while driving a futuristic and elegant sports car",
    carWidth: 380,
    carHeight: 120,
    carClass:
      "bottom-[12px] md:bottom-[20px] left-0 right-0 mx-auto w-[75%] min-[850px]:w-[78%] max-w-[460px] max-h-[48%] h-auto object-contain",
  },
};

export default function Advertisement({number, carSrc}: AdvertisementProps) {
  const ad = ads[number];

  // Показываем баннер целиком, только когда загрузились ОБА изображения
  const [bgLoaded, setBgLoaded] = useState(false);
  const [carLoaded, setCarLoaded] = useState(false);
  const isReady = bgLoaded && carLoaded;

  return (
    <aside className={`adv-bg adv-${number} relative overflow-hidden rounded-[10px] ${isReady ? "" : "skeleton"}`}>
      <div className={`absolute inset-0 transition-opacity duration-300 ${isReady ? "opacity-100" : "opacity-0"}`}>
        {/* Фоновое изображение */}
        <Image
          src={`/adv/adv-${number}.svg`}
          alt=""
          fill
          priority
          onLoad={() => setBgLoaded(true)}
          onError={() => setBgLoaded(true)}
          className="object-cover"
        />

        <div className="absolute top-[16px] left-[16px] right-[16px] text-white z-10 min-[480px]:top-[18px] min-[480px]:left-[20px] sm:top-[24px] sm:left-[24px] sm:right-[24px]">
          <div className="flex flex-col gap-[6px] min-[480px]:gap-[8px] sm:gap-[16px]">
            <h2 className="adv-title">{ad.title}</h2>
            <p className="adv-text">{ad.text}</p>
          </div>

          {ad.buttonClass && (
            <Link
              href={`/category`}
              className={`btn mt-[12px] w-[106px] h-[34px] text-s-10 font-semibold tracking-[-0.02em] leading-[150%] text-white min-[480px]:mt-[14px] min-[480px]:w-[114px] min-[480px]:h-[38px] min-[480px]:text-[13px] sm:mt-[18px] sm:w-[120px] sm:h-[42px] sm:text-s-9 md:mt-[20px] md:h-[44px] md:text-s-8 ${ad.buttonClass}`}
            >
              Rental Car
            </Link>
          )}
        </div>

        {/* Изображение машины */}
        <Image
          src={carSrc ?? ad.carSrc!}
          alt=""
          width={ad.carWidth}
          height={ad.carHeight}
          priority
          onLoad={() => setCarLoaded(true)}
          onError={() => setCarLoaded(true)}
          className={`absolute z-10 ${ad.carClass}`}
        />
      </div>
    </aside>
  );
}