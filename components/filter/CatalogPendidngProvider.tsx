'use client'

import {
    createContext,
    useCallback,
    useContext,
    useState,
    useTransition,
    type ReactNode,
    type TransitionStartFunction,
} from "react"

//что содержит контекст
interface CatalogPendingContextProps {
    isPending: boolean
    startTransition: TransitionStartFunction
    isFilterDrawerOpen: boolean
    openFilterDrawer: () => void
    closeFilterDrawer: () => void
    toggleFilterDrawer: () => void
}

//создание контекста 1 раз
const CatalogPendingContext = createContext<CatalogPendingContextProps | null>(null)

// Один общий контекст на сайдбар, шторку фильтров, шапку и список машин.
export default function CatalogPendingProvider({ children }: { children: ReactNode }) {
    const [isPending, startTransition] = useTransition()
    const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false)

    const openFilterDrawer = useCallback(() => setIsFilterDrawerOpen(true), [])
    const closeFilterDrawer = useCallback(() => setIsFilterDrawerOpen(false), [])
    const toggleFilterDrawer = useCallback(() => setIsFilterDrawerOpen((prev) => !prev), [])

    return (
        <CatalogPendingContext.Provider
            //все что в вэлью доступно чилдренам
            value={{
                isPending,
                startTransition,
                isFilterDrawerOpen,
                openFilterDrawer,
                closeFilterDrawer,
                toggleFilterDrawer,
            }}
        >
            {children}
        </CatalogPendingContext.Provider>
    )
}

// Вне провайдера (например, сайдбар на странице car-details) работает локальный transition.
export function useCatalogTransition(): Pick<CatalogPendingContextProps, "isPending" | "startTransition"> {
    const shared = useContext(CatalogPendingContext)

    if (!shared) {
        throw new Error("Component must be in <CatalogPendingProvider>")
    }

    return { isPending: shared.isPending, startTransition: shared.startTransition }
}

export function useFilterDrawer() {
    const shared = useContext(CatalogPendingContext)

    if (!shared) {
        throw new Error("Component must be in <CatalogPendingProvider>")
    }

    return {
        isFilterDrawerOpen: shared.isFilterDrawerOpen,
        openFilterDrawer: shared.openFilterDrawer,
        closeFilterDrawer: shared.closeFilterDrawer,
        toggleFilterDrawer: shared.toggleFilterDrawer,
    }
}
