'use client'

import { createContext, useContext, useTransition, type ReactNode, type TransitionStartFunction } from "react"

interface CatalogPendingContextProps {
    isPending: boolean
    startTransition: TransitionStartFunction
}

const CatalogPendingContext = createContext<CatalogPendingContextProps | null>(null)

// Один общий useTransition на сайдбар и список. Без общего контекста
// чекбокс знал бы о своём isPending, а список машин не знал бы ничего.
export default function CatalogPendingProvider({ children }: { children: ReactNode }) {
    const [isPending, startTransition] = useTransition()

    return (
        <CatalogPendingContext.Provider value={{ isPending, startTransition }}>
            {children}
        </CatalogPendingContext.Provider>
    )
}

// Вне провайдера (например, сайдбар на странице car-details) работает локальный transition.
export function useCatalogTransition(): CatalogPendingContextProps {
    const shared = useContext(CatalogPendingContext)
    const [isPending, startTransition] = useTransition()

    return shared ?? { isPending, startTransition }
}