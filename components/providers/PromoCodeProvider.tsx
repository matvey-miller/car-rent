'use client'

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react"

export interface AppliedPromo {
    code: string
    discountPercent: number
}

interface PromoCodeContextValue {
    appliedPromo: AppliedPromo | null
    setAppliedPromo: Dispatch<SetStateAction<AppliedPromo | null>>
}

const PromoCodeContext = createContext<PromoCodeContextValue | null>(null)

export default function PromoCodeProvider({ children }: { children: ReactNode }) {
    const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null)

    return (
        <PromoCodeContext.Provider value={{ appliedPromo, setAppliedPromo }}>
            {children}
        </PromoCodeContext.Provider>
    )
}

export function usePromoCode() {
    const ctx = useContext(PromoCodeContext)
    if (!ctx) {
        throw new Error("usePromoCode must be used within <PromoCodeProvider>")
    }
    return ctx
}