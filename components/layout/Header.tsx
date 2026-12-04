"use client"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { Suspense } from "react"
import { ArrowRight } from "lucide-react"
import { useCatalogTransition, useFilterDrawer } from "../filter/CatalogPendidngProvider"
import TopProgressBar from "../ui/TopProgressBar"
import { SearchBarSkeleton } from "../skeleton/SearchBarSkeleton"
import NotificationsMenu from "./NotificationsMenu"

export default function Header() {
    return (
        <header className="relative w-full box-border border-b border-secondary-200/40 bg-white">
            <Suspense>
                <HeaderProgress />
            </Suspense>

            <div className="max-w-[1440px] mx-auto w-full px-[24px] pt-[28px] pb-[24px] md:flex md:h-[124px] md:items-center md:px-[32px] md:py-0 lg:pl-[60px] lg:pr-[32px]">
                <div className="flex flex-1 flex-wrap items-center justify-between gap-y-[24px] md:h-[44px] md:flex-nowrap md:gap-[24px] lg:gap-[64px]">
                    <Link className="logo" href="/">MLR-MORENT</Link>

                    <Suspense fallback={<SearchBarSkeleton />}>
                        <SearchBar />
                    </Suspense>

                    <ButtonsPannel />
                </div>
            </div>
        </header>
    )
}

function SearchBar() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const defaultValue = searchParams.get("q") || ""
    const isCategoryPage = pathname === "/category"

    const { startTransition } = useCatalogTransition()
    const { isFilterDrawerOpen, openFilterDrawer } = useFilterDrawer()

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = String(formData.get("query") || "").trim()

        startTransition(() => {
            if (!query) {
                const params = new URLSearchParams(searchParams.toString())
                params.delete("q")
                params.delete("limit")
                const qs = params.toString()
                router.push(qs ? `/category?${qs}` : "/category")
            } else {
                const params = new URLSearchParams(searchParams.toString())
                params.set("q", query)
                params.delete("limit")
                router.push(`/category?${params.toString()}`)
            }
        })
    }

    return (
        // телефон: поиск на второй строке; кнопка фильтра появляется только на /category и только < lg
        // md+: «пилюлеобразный» блок 44px высотой
        <form
            onSubmit={handleSubmit}
            className="order-last flex w-full items-center gap-[12px] md:order-none md:h-[44px] md:w-auto md:min-w-0 md:max-w-[492px] md:flex-1 md:justify-between md:gap-[8px] md:rounded-[70px] md:border md:border-secondary-200/80 md:pl-[20px] md:pr-[6px]"
        >
            <div className="flex h-[48px] min-w-0 flex-1 items-center gap-[10px] rounded-[10px] border border-secondary-200/80 pl-[14px] pr-[6px] sm:pl-[20px] md:h-full md:gap-[14px] md:rounded-none md:border-0 md:px-0">
                <img
                    src="/header/search-normal.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-[20px] h-[20px] sm:w-[24px] sm:h-[24px] shrink-0 pointer-events-none"
                />

                <input
                    key={defaultValue}
                    name="query"
                    defaultValue={defaultValue}
                    type="text"
                    placeholder="Search something here"
                    className="min-w-0 outline-none flex-1 bg-transparent text-s-9 tracking-[-0.02em] text-secondary-400 placeholder:text-secondary-300"
                />

                <button
                    type="submit"
                    aria-label="Search"
                    className="icon-btn flex h-[34px] w-[34px] md:h-[32px] md:w-[32px] shrink-0 items-center justify-center rounded-[8px] md:rounded-full bg-primary-500 text-white cursor-pointer"
                >
                    <ArrowRight className="w-[16px] h-[16px]" aria-hidden="true" />
                </button>
            </div>

            {isCategoryPage && (
                <button
                    type="button"
                    onClick={openFilterDrawer}
                    aria-label="Open filters"
                    aria-expanded={isFilterDrawerOpen}
                    className="icon-btn flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[10px] border border-secondary-200/80 bg-white cursor-pointer md:h-[32px] md:w-[36px] md:rounded-none md:border-0 md:border-l md:border-secondary-100 md:bg-transparent md:pl-[8px] lg:hidden"
                >
                    <img
                        src="/header/filter.svg"
                        alt=""
                        aria-hidden="true"
                        className="w-[22px] h-[22px] md:w-[24px] md:h-[24px] pointer-events-none"
                    />
                </button>
            )}
        </form>
    )
}

function ButtonsPannel() {
    const account = useSession()

    const profileHref = account.status === "authenticated" ? "/profile" : "/login"
    const avatarSrc =
        account.status === "authenticated"
            ? account.data?.user?.image || "/users/default.svg"
            : "/users/default.svg"

    return (
        <div className="ml-auto flex items-center gap-[10px] sm:gap-[12px] lg:gap-[20px]">
            <Link
                href="/profile/favorites"
                aria-label="Favorites"
                className="icon-btn hidden h-[44px] w-[44px] cursor-pointer md:block"
            >
                <img
                    src="/header/Like.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full pointer-events-none"
                />
            </Link>

            <NotificationsMenu />

            <Link
                href={profileHref}
                aria-label="Profile"
                className="icon-btn block h-[40px] w-[40px] md:h-[44px] md:w-[44px] shrink-0 cursor-pointer"
            >
                <img
                    src={avatarSrc}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full rounded-full object-cover pointer-events-none"
                />
            </Link>
        </div>
    )
}

// На /category индикатор рисует сам каталог (CatalogPendingArea), иначе будет две полоски.
// На остальных страницах (например, поиск с главной) полоска появляется под шапкой.
function HeaderProgress() {
    const { isPending } = useCatalogTransition()
    const pathname = usePathname()

    if (!isPending || pathname === "/category") return null
    return <TopProgressBar />
}
