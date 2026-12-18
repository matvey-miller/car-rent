'use client'

import { useEffect, useRef, useState, type ReactNode } from "react"

const HIGHLIGHT_DURATION_MS = 3500

export default function RentalHighlightWrapper({ children }: { children: ReactNode }) {
    const wrapperRef = useRef<HTMLDivElement>(null)
    const [isHighlighted, setIsHighlighted] = useState(true)

    useEffect(() => {
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

        const rafId = requestAnimationFrame(() => {
            wrapperRef.current?.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "center",
            })
        })

        // Убираем ?highlight=... из адресной строки без лишнего перерендера сервера
        window.history.replaceState(null, "", window.location.pathname)

        const timerId = setTimeout(() => {
            setIsHighlighted(false)
        }, HIGHLIGHT_DURATION_MS)

        return () => {
            cancelAnimationFrame(rafId)
            clearTimeout(timerId)
        }
    }, [])

    return (
        <div
            ref={wrapperRef}
            className={isHighlighted ? "rental-highlight" : "rental-highlight-fade"}
        >
            {children}
        </div>
    )
}