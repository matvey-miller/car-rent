'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Bell, ChevronRight, LogIn, X } from "lucide-react"
import { getRentalNotifications } from "../../lib/actions"
import type { RentalNotification } from "../../data/rentals"
import BookingStatusBadge from "../booking/BookingStatusBadge"

interface NotificationsMenuProps {
    //хедер следит за нажатием, чтобы управлять своим скрытием
    onOpenChange: (isOpen: boolean) => void
}

export default function NotificationsMenu({ onOpenChange }: NotificationsMenuProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [authenticated, setAuthenticated] = useState<boolean | null>(null)
    const [notifications, setNotifications] = useState<RentalNotification[]>([])
    const [error, setError] = useState<string | null>(null)
    const [mobileTop, setMobileTop] = useState(80)

    const containerRef = useRef<HTMLDivElement>(null)
    const prefersReducedMotion = useReducedMotion()



    const close = useCallback(() => setIsOpen(false), [])

    const updateMobilePosition = useCallback(() => {
        if (!containerRef.current) return
        const rect = containerRef.current.getBoundingClientRect()
        setMobileTop(Math.max(12, Math.round(rect.bottom + 12)))
    }, [])

    const fetchNotifications = useCallback(async () => {
        setIsLoading(true)
        setError(null)
        try {
            const res = await getRentalNotifications()
            setAuthenticated(res.authenticated)
            setNotifications(res.notifications)
        } catch {
            setError("Could not load notifications. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }, [])

    function handleToggle() {
        const nextOpen = !isOpen
        if (nextOpen) {
            updateMobilePosition()
        }
        setIsOpen(nextOpen)
        if (nextOpen) {
            fetchNotifications()
        }
    }

    // Закрытие по Escape, тапу/клику вне окна и блокировка скролла фона на мобильных (< 640px)
    useEffect(() => {
        if (!isOpen) return
        //хедеру запрещено сжиматься
        onOpenChange(true)

        const mobileQuery = window.matchMedia("(max-width: 639px)")
        const originalOverflow = document.body.style.overflow

        const syncScrollLock = () => {
            document.body.style.overflow = mobileQuery.matches ? "hidden" : originalOverflow
        }

        syncScrollLock()

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") close()
        }

        const handlePointerDown = (e: PointerEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                close()
            }
        }

        const handleResize = () => {
            syncScrollLock()
            if (mobileQuery.matches) {
                updateMobilePosition()
            }
        }

        document.addEventListener("keydown", handleKeyDown)
        document.addEventListener("pointerdown", handlePointerDown)
        window.addEventListener("resize", handleResize)

        return () => {
            document.body.style.overflow = originalOverflow
            document.removeEventListener("keydown", handleKeyDown)
            document.removeEventListener("pointerdown", handlePointerDown)
            window.removeEventListener("resize", handleResize)
            //Хедер модет вновь сжиматься
            onOpenChange(false)
        }
    }, [isOpen, close, updateMobilePosition, onOpenChange])
    


    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={handleToggle}
                aria-label="Notifications"
                aria-expanded={isOpen}
                aria-haspopup="dialog"
                className="icon-btn header-icon-btn"
            >
                <img src="/header/Notification.svg" alt="" aria-hidden="true" />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Мягкое затемнение фона на мобильных для закрытия попапа по тапу вне окна */}
                        <motion.div
                            key="notifications-backdrop"
                            aria-hidden="true"
                            onClick={close}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
                            className="fixed inset-0 z-40 bg-secondary-900/25 backdrop-blur-[1px] sm:hidden"
                        />

                        <motion.div
                            key="notifications-popover"
                            role="dialog"
                            aria-label="Rental notifications"
                            style={{ "--mobile-top": `${mobileTop}px` } as CSSProperties}
                            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: "easeOut" }}
                            className="fixed left-[16px] right-[16px] top-[var(--mobile-top)] z-50 flex flex-col max-h-[calc(100dvh-var(--mobile-top)-16px)] rounded-[10px] border border-secondary-100 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+12px)] sm:w-[400px] sm:max-h-[480px] overflow-hidden"
                        >
                            {/* Шапка панели */}
                            <div className="flex items-center justify-between gap-3 border-b border-secondary-100 bg-white px-[20px] py-[16px] shrink-0">
                                <div className="flex items-center gap-[10px]">
                                    <h2 className="text-s-8 font-bold tracking-[-0.02em] text-secondary-500">
                                        Notifications
                                    </h2>
                                    {authenticated && !isLoading && notifications.length > 0 && (
                                        <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-[4px] bg-primary-500 px-[8px] text-s-10 font-bold text-white">
                                            {notifications.length}
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={close}
                                    aria-label="Close notifications"
                                    className="flex h-[32px] w-[32px] items-center justify-center rounded-[8px] bg-bg-color text-secondary-400 hover:text-secondary-500 cursor-pointer transition-colors"
                                >
                                    <X className="w-[16px] h-[16px]" aria-hidden="true" />
                                </button>
                            </div>

                            {/* Содержимое: высота подстраивается под контент, при переполнении включается скролл */}
                            <div className="min-h-0 flex-1 overflow-y-auto p-[16px] flex flex-col gap-[12px]">
                                {isLoading && <NotificationsSkeleton />}

                                {!isLoading && error && (
                                    <div className="flex flex-col items-center justify-center gap-[12px] py-[24px] text-center">
                                        <p className="text-s-9 font-medium text-[#FF4423]">{error}</p>
                                        <button
                                            type="button"
                                            onClick={fetchNotifications}
                                            className="btn h-[36px] px-[16px] bg-primary-500 text-s-9 font-semibold text-white cursor-pointer"
                                        >
                                            Try again
                                        </button>
                                    </div>
                                )}

                                {!isLoading && !error && authenticated === false && (
                                    <div className="flex flex-col items-center justify-center gap-[16px] py-[28px] px-[16px] text-center">
                                        <div className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-secondary-100 text-secondary-400">
                                            <LogIn className="w-[22px] h-[22px]" aria-hidden="true" />
                                        </div>
                                        <p className="max-w-[260px] text-s-9 font-medium leading-[150%] tracking-[-0.02em] text-secondary-300">
                                            Sign in to your account to view your active and upcoming rental notifications.
                                        </p>
                                        <Link
                                            href="/login"
                                            onClick={close}
                                            className="btn h-[38px] px-[20px] bg-primary-500 text-s-9 font-semibold text-white"
                                        >
                                            Sign in
                                        </Link>
                                    </div>
                                )}

                                {!isLoading && !error && authenticated === true && notifications.length === 0 && (
                                    <div className="flex flex-col items-center justify-center gap-[12px] py-[28px] px-[16px] text-center">
                                        <div className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-secondary-100 text-secondary-300">
                                            <Bell className="w-[22px] h-[22px]" aria-hidden="true" />
                                        </div>
                                        <div className="flex flex-col gap-[4px]">
                                            <p className="text-s-8 font-semibold text-secondary-500">
                                                No active notifications
                                            </p>
                                            <p className="text-s-10 font-medium text-secondary-300">
                                                Your active and upcoming rentals will appear here.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {!isLoading && !error && authenticated === true && notifications.length > 0 && (
                                    notifications.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`/my-rentals/${item.id}`}
                                            onClick={close}
                                            className="group flex items-center gap-[12px] rounded-[10px] border border-secondary-100 bg-bg-color/60 p-[12px] hover:border-primary-300 hover:bg-primary-100/20 transition-colors"
                                        >
                                            <div className="flex h-[48px] w-[72px] shrink-0 items-center justify-center rounded-[8px] bg-primary-100/60 p-[6px]">
                                                <img
                                                    src={item.carImage}
                                                    alt={item.carName}
                                                    className="max-h-full max-w-full object-contain"
                                                />
                                            </div>

                                            <div className="min-w-0 flex-1 flex flex-col gap-[4px]">
                                                <div className="flex items-center justify-between gap-[8px]">
                                                    <h3 className="truncate text-s-9 font-bold tracking-[-0.02em] text-secondary-500 group-hover:text-primary-500 transition-colors">
                                                        {item.carName}
                                                    </h3>
                                                    <div className="shrink-0 origin-right scale-[0.85]">
                                                        <BookingStatusBadge status={item.status} />
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between gap-[8px]">
                                                    <span
                                                        className={`truncate text-s-10 font-semibold ${item.status === "overdue"
                                                            ? "text-[#FF4423]"
                                                            : "text-secondary-400"
                                                            }`}
                                                    >
                                                        {item.timeText}
                                                    </span>
                                                    <span className="shrink-0 text-s-10 font-medium text-secondary-300">
                                                        {item.dateRange}
                                                    </span>
                                                </div>
                                            </div>

                                            <ChevronRight
                                                className="w-[16px] h-[16px] shrink-0 text-secondary-300 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}

function NotificationsSkeleton() {
    return (
        <div className="flex flex-col gap-[12px]" aria-hidden="true">
            {[0, 1, 2].map((i) => (
                <div
                    key={i}
                    className="flex items-center gap-[12px] rounded-[10px] border border-secondary-100 bg-bg-color/40 p-[12px]"
                >
                    <div className="skeleton h-[48px] w-[72px] shrink-0 rounded-[8px]" />
                    <div className="flex-1 flex flex-col gap-[8px]">
                        <div className="skeleton h-[16px] w-[65%]" />
                        <div className="skeleton h-[14px] w-[45%]" />
                    </div>
                </div>
            ))}
        </div>
    )
}



