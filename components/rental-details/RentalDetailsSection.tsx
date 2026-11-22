'use client'
import Image from "next/image"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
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
    const router = useRouter()
    const searchParams = useSearchParams()
    const currentParamsStr = searchParams.toString()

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
        router.push(`/category?${params.toString()}`)
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-[32px] w-full">
            <div className={`relative w-full h-[132px] flex items-center ${compact ? "r-details-compact justify-between" : "justify-center gap-[44px]"}`}>
                <RentalDetailsForm title="Pick - Up" number={1} data={pickUp} onChange={setPickUp} />

                <div className={compact ? "absolute left-1/2 -translate-x-1/2 z-20" : "relative"}>
                    <button type="button" onClick={handleSwap} aria-label='swap Pick-Up and Drop-Off locations' className="w-[60px] h-[60px] flex items-center justify-center rounded-[10px] bg-primary-500 shrink-0 relative z-10 cursor-pointer">
                        <Image src="/rental-details/swap.svg" alt="swap" width={24} height={24} />
                    </button>
                    <div className="w-[60px] h-[42px] absolute rounded-[10px] bg-primary-500 shrink-0 blur-[20px] opacity-[40%] z-0 bottom-0 bg-[#103293]"></div>
                </div>
                
                <RentalDetailsForm title="Drop - Off" number={2} data={dropOff} onChange={setDropOff} />
            </div>

            {error && (
                <div className="text-s-8 font-semibold text-red-500 mt-[-16px]">
                    {error}
                </div>
            )}

            <button type="submit" className="btn bg-primary-500 w-[160px] h-[44px] text-s-8 font-bold tracking-[-0.02em] text-white cursor-pointer">
                Search Cars
            </button>
        </form>
    )
}