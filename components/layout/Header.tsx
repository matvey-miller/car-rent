"use client"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { usePathname } from "next/navigation"
import { useCatalogTransition } from "../filter/CatalogPendidngProvider"
import TopProgressBar from "../ui/TopProgressBar"
import {SearchBarSkeleton} from "../skeleton/SearchBarSkeleton"

export default function Header() {
    return (
        <header className="relative w-full box-border border-b border-secondary-200/40 bg-white">
            <Suspense>
                <HeaderProgress />
            </Suspense>
            
            {/* остальное без изменений */}
            <div className="max-w-[1440px] mx-auto w-full px-[24px] pt-[28px] pb-[24px] md:flex md:h-[124px] md:items-center md:px-[32px] md:py-0 lg:pl-[60px] lg:pr-[32px]">

                <div className="flex flex-1 flex-wrap items-center justify-between gap-y-[24px] md:h-[44px] md:flex-nowrap md:gap-[24px] lg:gap-[64px]">

                    <Link className="logo" href="/">MLR-MORENT</Link>

                    <Suspense fallback={<SearchBarSkeleton/>}>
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
    const searchParams = useSearchParams()
    const defaultValue = searchParams.get("q") || ""

    const { startTransition } = useCatalogTransition()

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = String(formData.get("query") || "").trim()

        startTransition(() => {
            if (!query) {
                router.push("/category")
            } else {
                const params = new URLSearchParams(searchParams.toString())
                params.set("q", query)
                router.push(`/category?${params.toString()}`)
            }
        })
    }

    return (
        // телефон: поиск на второй строке; поле и кнопка фильтра — два отдельных блока 48px высотой
        // md+: один «пилюлеобразный» блок 44px высотой, как в десктопном макете
        <form onSubmit={handleSubmit} className="order-last flex w-full items-center gap-[16px] md:order-none md:h-[44px] md:w-auto md:min-w-0 md:max-w-[492px] md:flex-1 md:justify-between md:gap-0 md:rounded-[70px] md:border md:border-secondary-200/80 md:px-[20px]">
            <div className="flex h-[48px] min-w-0 flex-1 items-center gap-[12px] rounded-[10px] border border-secondary-200/80 px-[20px] md:mr-[20px] md:h-auto md:gap-[20px] md:rounded-none md:border-0 md:px-0">
                <img src="/header/search-normal.svg" alt="" className="w-[24px] h-[24px] shrink-0" />

                <input name='query' defaultValue={defaultValue} type="text" placeholder="Search something here" className='min-w-0 outline-none flex-1 text-s-9 tracking-[-0.02em] text-secondary-400' />
            </div>

            <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[10px] border border-secondary-200/80 md:h-auto md:w-auto md:rounded-none md:border-0">
                <img src="/header/filter.svg" alt="" className="w-[24px] h-[24px]" />
            </div>
        </form>
    )
}

function ButtonsPannel() {
    const account = useSession()
    // Хук useRouter больше не нужен, можешь его удалить из импортов!

    // Динамически определяем, куда ведет ссылка
    const profileHref = account.status === "authenticated" ? "/profile" : "/login";

    // Динамически определяем картинку (с защитой от отсутствия аватарки)
    const avatarSrc = account.status === "authenticated"
        ? (account.data?.user?.image || "/users/default.svg")
        : "/users/default.svg";

    return (
        <div className="ml-auto flex items-center gap-[12px] lg:gap-[20px]">
            <Link href="/profile/favorites" aria-label="Favorites" className="icon-btn hidden h-[44px] w-[44px] cursor-pointer md:block">
                <img src="/header/Like.svg" alt="" aria-hidden="true" className="w-full h-full pointer-events-none" />
            </Link>

            <button type="button" aria-label="Notifications" className="icon-btn hidden h-[44px] w-[44px] cursor-pointer md:block">
                <img src="/header/Notification.svg" alt="" aria-hidden="true" className="w-full h-full pointer-events-none" />
            </button>

            <button type="button" aria-label="Settings" className="icon-btn hidden h-[44px] w-[44px] cursor-pointer md:block">
                <img src="/header/Settings.svg" alt="" aria-hidden="true" className="w-full h-full pointer-events-none" />
            </button>

            {/* Заменили <button> на <Link> */}
            <Link
                href={profileHref}
                aria-label="Profile"
                // block нужен, чтобы ссылка вела себя как контейнер с размерами
                className="icon-btn block h-[44px] w-[44px] shrink-0 cursor-pointer"
            >
                <img
                    src={avatarSrc}
                    alt=""
                    aria-hidden="true"
                    // Оставляем pointer-events-none на всякий случай, как правило хорошего тона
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