'use client'

import { useEffect } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { X } from "lucide-react"
import { typeFilters, capacityFilters } from "../../data/filters"
import FilterSection from "./FilterSection"
import FilterPrice from "./FilterPrice"
import { useFilterDrawer } from "./CatalogPendidngProvider"

export default function FilterDrawer() {
    const { isFilterDrawerOpen, closeFilterDrawer } = useFilterDrawer()
    const prefersReducedMotion = useReducedMotion()

    // Сбрасываем состояние при размонтировании (например, при уходе со страницы /category)
    useEffect(() => {
        return () => closeFilterDrawer()
    }, [closeFilterDrawer])

    // Блокировка скролла, закрытие по Escape и автозакрытие на lg+ экранах
    useEffect(() => {
        if (!isFilterDrawerOpen) return

        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeFilterDrawer()
        }

        const mediaQuery = window.matchMedia("(min-width: 1024px)")
        const handleMediaChange = (e: MediaQueryListEvent) => {
            if (e.matches) closeFilterDrawer()
        }

        document.addEventListener("keydown", handleKeyDown)
        mediaQuery.addEventListener("change", handleMediaChange)

        return () => {
            document.body.style.overflow = originalOverflow
            document.removeEventListener("keydown", handleKeyDown)
            mediaQuery.removeEventListener("change", handleMediaChange)
        }
    }, [isFilterDrawerOpen, closeFilterDrawer])

    return (
        <AnimatePresence>
            {isFilterDrawerOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Filter cars"
                    className="fixed inset-0 z-50 lg:hidden"
                >
                    {/* Затемнённый фон */}
                    <motion.div
                        aria-hidden="true"
                        onClick={closeFilterDrawer}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                        className="absolute inset-0 bg-secondary-900/50 backdrop-blur-[2px]"
                    />

                    {/* Выдвижная панель слева */}
                    <motion.aside
                        initial={prefersReducedMotion ? { opacity: 0 } : { x: "-100%" }}
                        animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { x: "-100%" }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: "easeOut" }}
                        className="relative z-10 flex h-full w-[min(320px,88vw)] flex-col bg-white shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-secondary-100 px-[24px] py-[20px]">
                            <h2 className="text-s-6 font-bold tracking-[-0.02em] text-secondary-500">
                                Filters
                            </h2>
                            <button
                                type="button"
                                onClick={closeFilterDrawer}
                                aria-label="Close filters"
                                className="flex h-[36px] w-[36px] items-center justify-center rounded-[10px] bg-bg-color text-secondary-400 hover:text-secondary-500 cursor-pointer transition-colors"
                            >
                                <X className="w-[18px] h-[18px]" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-[24px] py-[28px] flex flex-col gap-[44px]">
                            <FilterSection title="T Y P E" type="type" checkboxes={typeFilters} />
                            <FilterSection title="C A P A C I T Y" type="capacity" checkboxes={capacityFilters} />
                            <FilterPrice />
                        </div>
                    </motion.aside>
                </div>
            )}
        </AnimatePresence>
    )
}
