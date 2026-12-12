'use client'

import { useState, CSSProperties } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { categoryUrl } from "../../lib/utils"
import { useCatalogTransition } from "./CatalogPendidngProvider"
import { useFilters } from "../providers/FiltersProvider"

const MAX_PRICE = 131.43;
const DEFAULT_PRICE = 100;

export default function FilterPrice() {
    const {currentFilters, maxPriceUpdate} = useFilters()
    const price = currentFilters.maxPrice

    
    
    return (
        // из-за key обновляется слайдер даже если пользователь вернется на страницу назад
        <PriceSlider key={price} initialPrice={price} onApply={maxPriceUpdate}/>
    )
}

function PriceSlider({ initialPrice, onApply }: { initialPrice: number, onApply: (price: number) => void }) {
    const [price, setPrice] = useState(initialPrice)

    // процент заливки работает на любой ширине сайдбара без вылезания за края
    const fillPercent = Math.min(100, Math.max(0, (price / MAX_PRICE) * 100))
    
    return (
        <section className="flex flex-col gap-[28px]">
            <h3 className="filter-title">P R I C E</h3>

            <div className="flex flex-col gap-[12px]">
                <input
                    type="range"
                    min={0}
                    max={MAX_PRICE}
                    step={1}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    onPointerUp={() => onApply(price)}
                    onKeyUp={() => onApply(price)}
                    className="filter-range"
                    style={{ "--fill": `${fillPercent}%` } as CSSProperties}
                    aria-label="Maximum price per day"
                />
                <p className="filter-text h-[24px] flex items-center">Max. ${price}.00</p>
            </div>
        </section>
    )
}