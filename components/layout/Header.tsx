"use client"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { usePathname } from "next/navigation"
import SearchBar from "./SearchBar"
import { Suspense, useEffect, useRef, useState } from "react"
import { useCatalogTransition } from "../filter/CatalogPendidngProvider"
import TopProgressBar from "../ui/TopProgressBar"
import { SearchBarSkeleton } from "../skeleton/SearchBarSkeleton"
import NotificationsMenu from "./NotificationsMenu"

export default function Header() {

    const [isNotificationOpen, setIsNotificationOpen] = useState(false)
    const isCompact = useCompactHeader(isNotificationOpen)

    return (
        <header
            className={`sticky z-30 w-full box-border border-b border-secondary-200/40 bg-white shadow-[0_1px_8px_rgba(26,32,44,0.06)] transition-[top] duration-200 ease-out motion-reduce:transition-none md:top-0 ${isCompact ? "-top-[46px]" : "top-0"
                }`}
        >
            <Suspense>
                <HeaderProgress />
            </Suspense>

            <div className="max-w-[1440px] mx-auto w-full px-[16px] py-[10px] sm:px-[24px] md:flex md:h-[76px] md:items-center md:px-[32px] md:py-0 lg:pl-[60px] lg:pr-[32px]">
                <div className="flex flex-1 flex-wrap items-center justify-between gap-y-[10px] md:h-[42px] md:flex-nowrap md:gap-[24px] lg:gap-[64px]">
                    <Link className="logo" href="/">MLR-MORENT</Link>

                    <Suspense fallback={<SearchBarSkeleton />}>
                        <SearchBar />
                    </Suspense>

                    <ButtonsPannel setNotificationOpen={setIsNotificationOpen} />
                </div>
            </div>
        </header>
    )
}

interface ButtonsPannelProps {
    setNotificationOpen: (isOpen: boolean) => void
}

function ButtonsPannel({ setNotificationOpen }: ButtonsPannelProps) {
    const account = useSession()

    const profileHref = account.status === "authenticated" ? "/profile" : "/login"
    const avatarSrc =
        account.status === "authenticated"
            ? account.data?.user?.image || "/users/default.svg"
            : "/users/default.svg"

    return (
        <div className="ml-auto flex items-center gap-[10px] sm:gap-[12px] lg:gap-[20px]">
            {account.status === "authenticated" && (
                <>
                    <Link
                        href="/profile/favorites"
                        aria-label="Favorites"
                        className="icon-btn header-icon-btn hidden md:block"
                    >
                        <img src="/header/Like.svg" alt="" aria-hidden="true" />
                    </Link>

                    <NotificationsMenu onOpenChange={setNotificationOpen} />
                </>
            )}


            <Link
                href={profileHref}
                aria-label="Profile"
                className="icon-btn header-icon-btn"
            >
                <img
                    src={avatarSrc}
                    alt=""
                    aria-hidden="true"
                    className="rounded-full object-cover"
                />
            </Link>
        </div>
    )
}



function HeaderProgress() {
    const { isPending } = useCatalogTransition()
    const pathname = usePathname()

    if (!isPending || pathname === "/category") return null
    return <TopProgressBar position="bottom" />
}


//-------------------------------------------------------------//
//                      Header-HOOK                            //
//-------------------------------------------------------------//


const TOP_SAFE_ZONE = 48
const SCROLL_THRESHOLD = 10

export function useCompactHeader(isNotificationsOpen: boolean): boolean {
    const [isCompact, setIsCompact] = useState(false)

    const lastScrollY = useRef(0)
    const rafId = useRef<number | null>(null)


    useEffect(() => {
        if (isNotificationsOpen) {
            setIsCompact(false)
            return
        }

        function onScroll() {
            if (rafId.current !== null) return
            rafId.current = window.requestAnimationFrame(update)
        }


        function update() {
            rafId.current = null

            const currentY = Math.max(0, window.scrollY)



            if (currentY <= TOP_SAFE_ZONE) {
                setIsCompact(false)
                lastScrollY.current = currentY
                return
            }

            const isAtBottom = currentY + window.innerHeight >= document.documentElement.scrollHeight - 2
            if (isAtBottom) {
                lastScrollY.current = currentY
                return
            }

            const delta = currentY - lastScrollY.current
            if (Math.abs(delta) < SCROLL_THRESHOLD) return

            setIsCompact(delta > 0)
            lastScrollY.current = currentY

        }

        const mediaQuery = window.matchMedia("(max-width: 767px)")

        function syncMode() {
            if (mediaQuery.matches) {
                lastScrollY.current = Math.max(0, window.scrollY)
                window.addEventListener("scroll", onScroll, { passive: true })
            } else {
                window.removeEventListener("scroll", onScroll)
                if (rafId.current !== null) {
                    window.cancelAnimationFrame(rafId.current)
                    rafId.current = null
                }
                setIsCompact(false)

            }
        }

        syncMode()
        mediaQuery.addEventListener("change", syncMode)

        return () => {
            mediaQuery.removeEventListener("change", syncMode)
            window.removeEventListener("scroll", onScroll)
            if (rafId.current !== null) {
                window.cancelAnimationFrame(rafId.current)
                rafId.current = null
            }

        }

    }, [isNotificationsOpen])

    return isCompact
}
