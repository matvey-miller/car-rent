'use client'

import { useSearchParams } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useRef, useState } from "react";

const TIMER_INTERVAL = 300

interface FilterState {
    type: string[]
    capacity: string[]
    maxPrice: number
}

export type CheckboxFilterKey = "type" | "capacity"

interface FiltersProviderProps {
    currentFilters: FilterState;
    toggleFilter: (key: CheckboxFilterKey, value: string) => void;
    maxPriceUpdate: (newPrice: number) => void;
}

const FiltersContext = createContext<FiltersProviderProps | null>(null)

export default function FiltersProvider({ children }: { children: ReactNode }) {




    //ДОСТАЕМ ТЕКУЩИЕ ФИЛЬТРЫ
    const searchParams = useSearchParams()
    const currentTypes = searchParams.getAll("type")
    const currentCapacity = searchParams.getAll("capacity")

    const rawPrice = searchParams.get("maxPrice")
    const parsedPrice = Number(rawPrice)

    const validPrice = (!rawPrice || isNaN(parsedPrice) || parsedPrice <= 0)
        ? 100
        : parsedPrice

    //вписали фильтры из URL
    const [currentFilters, setCurrentFilters] = useState<FilterState>({
        type: currentTypes,
        capacity: currentCapacity,
        maxPrice: validPrice
    })


    //Для дебаунса таймер и реф
    const timer = useRef<NodeJS.Timeout | null>(null)
    const theNewestFavorites = useRef<FilterState>(currentFilters)


    const toggleFilter = useCallback((key: CheckboxFilterKey, value: string) => {
        setCurrentFilters((prev) => {
            const list = prev[key]
            const updated = list.includes(value)
                ? list.filter((item) => item !== value)
                : [...list, value]

            return { ...prev, [key]: updated }
        })
    }, [])

    const maxPriceUpdate = useCallback((newPrice: number) => {
        setCurrentFilters((prev) => ({
            type: prev.type,
            capacity: prev.capacity,
            maxPrice: newPrice,
        }))
    }, [])



    function updateAndDebounce(newFilters: FilterState) {
        if (timer.current) {
            clearTimeout(timer.current)
        }

        theNewestFavorites.current = currentFilters

        timerRef.current = setTimeout(async () => {
            try {
                await updateFavorites(favoritesRef.current)
            } catch {
                //откат ui если запрос дпропнулся
                setFavorites(prevFavorites)
                favoritesRef.current = prevFavorites
            }
        }, TIMER_INTERVAL)
    }


    return (
        <FiltersContext.Provider
            value={{
                currentFilters,
                toggleFilter,
                maxPriceUpdate

            }}>
            {children}
        </FiltersContext.Provider>
    )


}

export function useFilters() {
    const ctx = useContext(FiltersContext)
    if (!ctx) {
        throw new Error("Component must be in <FiltersProvider>")
    }

    return ctx
}