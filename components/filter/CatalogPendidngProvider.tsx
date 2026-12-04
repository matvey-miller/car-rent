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

interface CatalogPendingContextProps {
    isPending: boolean
    startTransition: TransitionStartFunction
    isFilterDrawerOpen: boolean
    openFilterDrawer: () => void
    closeFilterDrawer: () => void
    toggleFilterDrawer: () => void
}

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
    const [isPending, startTransition] = useTransition()

    return shared
        ? { isPending: shared.isPending, startTransition: shared.startTransition }
        : { isPending, startTransition }
}

export function useFilterDrawer() {
    const shared = useContext(CatalogPendingContext)

    if (!shared) {
        return {
            isFilterDrawerOpen: false,
            openFilterDrawer: () => {},
            closeFilterDrawer: () => {},
            toggleFilterDrawer: () => {},
        }
    }

    return {
        isFilterDrawerOpen: shared.isFilterDrawerOpen,
        openFilterDrawer: shared.openFilterDrawer,
        closeFilterDrawer: shared.closeFilterDrawer,
        toggleFilterDrawer: shared.toggleFilterDrawer,
    }
}
