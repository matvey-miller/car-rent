'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Info } from "lucide-react"

const POPUP_DURATION_MS = 2500

interface PopUpContextProps {
    showPopUp: (message: string) => void
}

const PopUpContext = createContext<PopUpContextProps | null>(null)

// Один глобальный PopUp на весь сайт: любой клиентский компонент вызывает showPopUp("...")
export default function PopUpProvider({ children }: { children: ReactNode }) {
    const [message, setMessage] = useState<string | null>(null)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const prefersReducedMotion = useReducedMotion()

    const showPopUp = useCallback((text: string) => {
        if (timerRef.current) {
            clearTimeout(timerRef.current)
        }

        setMessage(text)
        timerRef.current = setTimeout(() => {
            setMessage(null)
            timerRef.current = null
        }, POPUP_DURATION_MS)
    }, [])

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current)
        }
    }, [])

    return (
        <PopUpContext.Provider value={{ showPopUp }}>
            {children}

            <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[24px] z-[60] flex justify-center px-[16px]">
                <AnimatePresence>
                    {message && (
                        <motion.div
                            key="PopUp"
                            role="status"
                            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: "easeOut" }}
                            className="flex items-center gap-[10px] rounded-[10px] bg-secondary-500 px-[20px] py-[14px] text-s-9 font-semibold tracking-[-0.02em] text-white shadow-xl"
                        >
                            <Info className="w-[18px] h-[18px] shrink-0 text-primary-300" aria-hidden="true" />
                            {message}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </PopUpContext.Provider>
    )
}

export function usePopUp() {
    const context = useContext(PopUpContext)

    if (context === null) {
        throw new Error("usePopUp must be used inside PopUpProvider")
    }

    return context
}
