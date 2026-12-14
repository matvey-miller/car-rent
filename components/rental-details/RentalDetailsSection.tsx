'use client'
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { Search } from "lucide-react"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { useCatalogTransition } from "../filter/CatalogPendidngProvider"
import RentalDetailsForm from "./RentalDetailsForm"


export type RentalState = {
    city: string;
    date: string;
    time: string;
}

// --- ЧИСТЫЕ ФУНКЦИИ (Вне компонента) ---

function getValuesFromParams(params: URLSearchParams, prefix: "pu" | "do"): RentalState {
    return {
        city: params.get(`${prefix}City`) || "",
        date: params.get(`${prefix}Date`) || "",
        time: params.get(`${prefix}Time`) || ""
    };
}

function validateDates(start: number, end: number): string | null {
    if (start < Date.now()) {
        return "Pick-up time cannot be in the past.";
    }
    if (end <= start) {
        return "Drop-off time must be after pick-up time.";
    }
    return null;
}

// --- КОМПОНЕНТ ---

export default function RentalDetailsSection({ compact }: { compact?: boolean }) {
    const [formRef] = useAutoAnimate()
    const router = useRouter()
    const searchParams = useSearchParams()
    const currentParamsStr = searchParams.toString()

    const { startTransition } = useCatalogTransition()
    const [swapCount, setSwapCount] = useState(0)

    const [prevUrl, setPrevUrl] = useState(currentParamsStr)
    const [error, setError] = useState<string | null>(null)

    const [pickUp, setPickUp] = useState<RentalState>(() => getValuesFromParams(searchParams, "pu"));
    const [dropOff, setDropOff] = useState<RentalState>(() => getValuesFromParams(searchParams, "do"));

    // Render-Phase Update
    if (currentParamsStr !== prevUrl) {
        setPrevUrl(currentParamsStr);
        setPickUp(getValuesFromParams(searchParams, "pu"));
        setDropOff(getValuesFromParams(searchParams, "do"));
        setError(null);
    }

    function handleSwap() {
        const tempPuCity = pickUp.city;
        setPickUp({ ...pickUp, city: dropOff.city });
        setDropOff({ ...dropOff, city: tempPuCity });
        setSwapCount((count) => count + 1)
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)

        const params = new URLSearchParams(searchParams.toString())

        const finalPuTime = (pickUp.date && !pickUp.time) ? "00:00" : pickUp.time;
        const finalDoTime = (dropOff.date && !dropOff.time) ? "00:00" : dropOff.time;

        if (pickUp.date && finalPuTime && dropOff.date && finalDoTime) {
            const start = new Date(`${pickUp.date}T${finalPuTime}`).getTime();
            const end = new Date(`${dropOff.date}T${finalDoTime}`).getTime();

            // Валидация вынесена в чистую функцию
            const validationError = validateDates(start, end);
            if (validationError) {
                setError(validationError);
                return;
            }

            params.set("puDate", pickUp.date)
            params.set("puTime", finalPuTime)
            params.set("doDate", dropOff.date)
            params.set("doTime", finalDoTime)
        } else {
            params.delete("puDate")
            params.delete("puTime")
            params.delete("doDate")
            params.delete("doTime")
        }

        if (pickUp.city) params.set("puCity", pickUp.city)
        else params.delete("puCity")

        if (dropOff.city) params.set("doCity", dropOff.city)
        else params.delete("doCity")

        params.delete("limit")
        startTransition(() => {
            router.push(`/category?${params.toString()}`)
        })
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col items-center gap-[16px] w-full">
            <div className={`r-details-row items-center ${compact ? "r-details-compact" : ""} ${swapCount === 0 ? "" : swapCount % 2 ? "swap-a" : "swap-b"}`}>
                <RentalDetailsForm title="Pick - Up" number={1} data={pickUp} onChange={setPickUp} />

                <div className="r-details-swap">
                    <button
                        type="button"
                        onClick={handleSwap}
                        aria-label="swap Pick-Up and Drop-Off locations"
                        className="w-[60px] h-[60px] flex items-center justify-center rounded-[10px] bg-primary-500 shrink-0 relative z-10 cursor-pointer transition-[transform,filter] duration-300 hover:brightness-110 active:scale-90 ease-out"
                        style={{ transform: `rotate(${swapCount * 180}deg)` }}
                    >
                        <Image
                            src="/rental-details/swap.svg"
                            alt="swap"
                            width={24}
                            height={24}
                        />
                    </button>
                    <div className="w-[60px] h-[42px] absolute rounded-[10px] bg-primary-500 shrink-0 blur-[20px] opacity-[40%] z-0 bottom-0 bg-[#103293]"></div>
                </div>

                <RentalDetailsForm title="Drop - Off" number={2} data={dropOff} onChange={setDropOff} />
            </div>

            {error && (
                <div className="text-s-8 font-semibold text-red-500 mt-[-4px]">
                    {error}
                </div>
            )}

            <button
                type="submit"
                className="btn !rounded-full bg-white text-primary-500 border border-primary-500/30 shadow-sm h-[44px] px-[28px] gap-[8px] text-s-8 font-bold tracking-[-0.02em] cursor-pointer"
            >
                <Search className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                <span>Search Cars</span>
            </button>
        </form>
    )
}