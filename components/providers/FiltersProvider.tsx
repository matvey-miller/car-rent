'use client'

import { ReadonlyURLSearchParams, useRouter, useSearchParams } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useRef, useState, useEffect } from "react";
import { categoryUrl } from "../../lib/utils";
import { useCatalogTransition } from "../filter/CatalogPendidngProvider";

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


    //вписали фильтры из URL
    const [currentFilters, setCurrentFilters] = useState<FilterState>(() => parseFilter(searchParams))

    //для синхронизации парамсов серчбара и локации и PickUp dropOff
    const theNewestSearchParams = useRef<ReadonlyURLSearchParams>(searchParams)
    //Для дебаунса таймер и реф
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const theNewestFilters = useRef<FilterState>(currentFilters)


    useEffect(() => {
        theNewestSearchParams.current = searchParams
        if (timer.current) return

        const fromUrl = parseFilter(theNewestSearchParams.current)

        setCurrentFilters(fromUrl)
        theNewestFilters.current = (fromUrl)

    }, [searchParams])


    //функция обновления фильтров
    const updateAndDebounce = useCallback((newestFilters: FilterState) => {
        if (timer.current) {
            clearTimeout(timer.current)
        }


        //таймер на 300ms для дебаунса
        timer.current = setTimeout(() => {
            //переходим на новую страницу -> нужно размонтировать таймер текуший
            timer.current = null
            
            //сборка фильтров из новейших данных
            const params = new URLSearchParams(theNewestSearchParams.current.toString())
            params.delete("type")
            newestFilters.type.forEach((filter) => (params.append("type", filter)))
            params.delete("capacity")
            newestFilters.capacity.forEach((filter) => (params.append("capacity", filter)))
            params.delete("maxPrice")
            if (newestFilters.maxPrice > 0 && newestFilters.maxPrice !== DEFAULT_PRICE) {
                params.append("maxPrice", String(newestFilters.maxPrice))
            }

            params.delete("limit")

            //Перекидываем на страницу с новыми фильтрами
            startTransition(() => {
                router.push(categoryUrl(params), { scroll: false })
            })

        }, TIMER_INTERVAL)
    }, [router, startTransition])


    //сборка новых type/capacity в локальных переменных перед обновлением
    const toggleFilter = useCallback((key: CheckboxFilterKey, value: string) => {

        const list = theNewestFilters.current[key]
        const updated = list.includes(value)
            ? list.filter((item) => item !== value)
            : [...list, value]



        const next = {
            ...theNewestFilters.current,
            [key]: updated
        }

        theNewestFilters.current = next


        setCurrentFilters(next)
        updateAndDebounce(next) // <---- кидаем в функцию обновления
    }, [updateAndDebounce])

    //сборка и обновление прайса в локальных переменных
    const maxPriceUpdate = useCallback((newPrice: number) => {
        const urlPrice = Number(newPrice) || DEFAULT_PRICE


        if (urlPrice === theNewestFilters.current.maxPrice) return

        const next = {
            type: theNewestFilters.current.type,
            capacity: theNewestFilters.current.capacity,
            maxPrice: urlPrice
        }
        theNewestFilters.current = next

        setCurrentFilters(next)
        updateAndDebounce(next) // <---- кидаем в функцию обновления
    }, [updateAndDebounce])

    //для размонтирования таймера при уходе со страницы
    useEffect(() => {
        return () => {
            if (timer.current) {
                clearTimeout(timer.current)
            }

        }
    }, [])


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

function parseFilter(searchParams: ReadonlyURLSearchParams): FilterState {
    const currentTypes = searchParams.getAll("type")
    const currentCapacity = searchParams.getAll("capacity")

    const currentPrice = Number(searchParams.get("maxPrice")) || DEFAULT_PRICE

    return {
        type: currentTypes,
        capacity: currentCapacity,
        maxPrice: currentPrice
    }
}