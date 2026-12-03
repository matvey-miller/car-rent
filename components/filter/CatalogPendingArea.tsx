'use client'

import type { ReactNode } from "react"
import TopProgressBar from "../ui/TopProgressBar"
import { useCatalogTransition } from "./CatalogPendidngProvider"

export default function CatalogPendingArea({ children }: { children: ReactNode }) {
    const { isPending } = useCatalogTransition()

    return (
        <div className="relative">
            {isPending && <TopProgressBar />}
            {/* gap такой же, как у родителя на странице категорий, чтобы вёрстка не сдвинулась */}
            <div className={`flex flex-col gap-[32px] md:gap-[36px] list-fade ${isPending ? "list-fade-pending" : ""}`}>
                {children}
            </div>
        </div>
    )
}