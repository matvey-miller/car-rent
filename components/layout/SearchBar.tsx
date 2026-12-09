import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { useCatalogTransition, useFilterDrawer } from "../filter/CatalogPendidngProvider"

export default function SearchBar() {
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
        <form
            onSubmit={handleSubmit}
            className="order-last flex w-full items-center gap-[10px] md:order-none md:h-[42px] md:w-auto md:min-w-0 md:max-w-[492px] md:flex-1 md:justify-between md:gap-[8px] md:rounded-[70px] md:border md:border-secondary-200/80 md:pl-[18px] md:pr-[5px]"
        >
            <div className="flex h-[40px] min-w-0 flex-1 items-center gap-[8px] rounded-[10px] border border-secondary-200/80 pl-[12px] pr-[4px] sm:pl-[16px] md:h-full md:gap-[12px] md:rounded-none md:border-0 md:px-0">
                <img
                    src="/header/search-normal.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] shrink-0 pointer-events-none"
                />

                <input
                    key={defaultValue}
                    name="query"
                    defaultValue={defaultValue}
                    type="text"
                    placeholder="Search something here"
                    className="min-w-0 outline-none flex-1 bg-transparent text-s-8 md:text-s-9 tracking-[-0.02em] text-secondary-400 placeholder:text-secondary-300"
                />

                <button
                    type="submit"
                    aria-label="Search"
                    className="icon-btn flex h-[30px] w-[30px] md:h-[32px] md:w-[32px] shrink-0 items-center justify-center rounded-[7px] md:rounded-full bg-primary-500 text-white cursor-pointer"
                >
                    <ArrowRight className="w-[15px] h-[15px]" aria-hidden="true" />
                </button>
            </div>

            {isCategoryPage && (
                <button
                    type="button"
                    onClick={openFilterDrawer}
                    aria-label="Open filters"
                    aria-expanded={isFilterDrawerOpen}
                    className="icon-btn flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[10px] border border-secondary-200/80 bg-white cursor-pointer md:h-[30px] md:w-[34px] md:rounded-none md:border-0 md:border-l md:border-secondary-100 md:bg-transparent md:pl-[8px] lg:hidden"
                >
                    <img
                        src="/header/filter.svg"
                        alt=""
                        aria-hidden="true"
                        className="w-[20px] h-[20px] md:w-[22px] md:h-[22px] pointer-events-none"
                    />
                </button>
            )}
        </form>
    )
}