'use client'

import { useRouter, useSearchParams } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useRef, useState } from "react";
import { categoryUrl } from "../../lib/utils";
import { useCatalogTransition } from "../filter/CatalogPendidngProvider";
import { capacityFilters } from "../../data/filters";

const TIMER_INTERVAL = 300
const DEFAULT_PRICE = 100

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
    const router = useRouter()
    const { startTransition } = useCatalogTransition()


    //ДОСТАЕМ ТЕКУЩИЕ ФИЛЬТРЫ
    const searchParams = useSearchParams()
    const currentTypes = searchParams.getAll("type")
    const currentCapacity = searchParams.getAll("capacity")

    const currentPrice = Number(searchParams.get("maxPrice")) || DEFAULT_PRICE

    //вписали фильтры из URL
    const [currentFilters, setCurrentFilters] = useState<FilterState>({
        type: currentTypes,
        capacity: currentCapacity,
        maxPrice: currentPrice
    })


    //Для дебаунса таймер и реф
    const timer = useRef<NodeJS.Timeout | null>(null)
    const theNewestFavorites = useRef<FilterState>(currentFilters)


    const toggleFilter = useCallback((key: CheckboxFilterKey, value: string) => {

        const list = theNewestFavorites.current[key]
        const updated = list.includes(value)
            ? list.filter((item) => item !== value)
            : [...list, value]


        
        const next = {
            ...theNewestFavorites.current,
            [key]: updated
        }

        theNewestFavorites.current = next
        

        setCurrentFilters(next)
        updateAndDebounce(next)
    }, [currentFilters])

    const maxPriceUpdate = useCallback((newPrice: number) => {
        const urlPrice = Number(newPrice) || DEFAULT_PRICE
        

        if (urlPrice === theNewestFavorites.current.maxPrice) return

        const next = {
            type: theNewestFavorites.current.type,
            capacity: theNewestFavorites.current.capacity,
            maxPrice: urlPrice
        }
        theNewestFavorites.current = next

        setCurrentFilters(next)
        updateAndDebounce(next)
    }, [currentFilters])



    function updateAndDebounce(newestFilters) {
        if (timer.current) {
            clearTimeout(timer.current)
        }


        const params = new URLSearchParams(searchParams.toString())
        params.delete("type")
        newestFilters.type.forEach((filter) => (params.append("type", filter)))
        params.delete("capacity")
        newestFilters.capacity.forEach((filter) => (params.append("capacity", filter)))
        params.delete("maxPrice")
        if (newestFilters.maxPrice >= 0 && newestFilters.maxPrice !== 100) {
            params.append("maxPrice", String(theNewestFavorites.current.maxPrice))
        }
        

        params.delete("limit")

        timer.current = setTimeout(async () => {
            //тут должен быть старт транзишон
            startTransition(() => {
                console.log(categoryUrl(params))
                router.push(categoryUrl(params), { scroll: false })
            })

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

function priceValidation(rawPrice: number | string) {
    const parsedPrice = Number(rawPrice)

    const validPrice = (!rawPrice || isNaN(parsedPrice) || parsedPrice <= 0)
        ? 100
        : parsedPrice

    return validPrice
}