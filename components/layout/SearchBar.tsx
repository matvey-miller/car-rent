'use client'
import { useRouter, useSearchParams, usePathname, ReadonlyURLSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, X } from "lucide-react"
import { useCatalogTransition, useFilterDrawer } from "../filter/CatalogPendidngProvider"

export default function SearchBar() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const defaultValue = searchParams.get("q") || ""
    const [searchValue, setSearchValue] = useState(defaultValue || "") //для обновления содержания инпута в реальном времени и генерации кнопки clear
    const isCategoryPage = pathname === "/category"
    const inputRef = useRef<HTMLInputElement>(null) // для превода фокуса на инпут после очистки
    const { startTransition } = useCatalogTransition()
    const { isFilterDrawerOpen, openFilterDrawer } = useFilterDrawer()
    
    const count  = isCategoryPage ? getFiltersCount(searchParams) : 0 //счетчик филтров над кнопкой фильтра


    function onClear() {
        setSearchValue('')
        inputRef.current?.focus()
    }



    useEffect(() => {
        setSearchValue(defaultValue)
    }, [defaultValue])




    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const nextUrl = buildCategorySearchUrl(searchParams.toString(), searchValue)
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur()
        }
        startTransition(() => router.push(nextUrl))
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="order-last flex w-full items-center gap-[10px] md:order-none md:h-[42px] md:w-auto md:min-w-0 md:max-w-[492px] md:flex-1 md:justify-between md:gap-[8px] md:rounded-[70px] md:border md:border-secondary-200/80 md:pl-[18px] md:pr-[5px] md:transition-[border-color,box-shadow] md:duration-200 md:ease-out motion-reduce:transition-none md:focus-within:border-primary-500 md:focus-within:ring-2 md:focus-within:ring-primary-500/15"
        >
            <div className="flex h-[40px] min-w-0 flex-1 items-center gap-[8px] rounded-[10px] border border-secondary-200/80 pl-[12px] pr-[4px] sm:pl-[16px] max-md:transition-[border-color,box-shadow] max-md:duration-200 max-md:ease-out motion-reduce:transition-none max-md:focus-within:border-primary-500 max-md:focus-within:ring-2 max-md:focus-within:ring-primary-500/15 md:h-full md:gap-[12px] md:rounded-none md:border-0 md:px-0">
                <img
                    src="/header/search-normal.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] shrink-0 pointer-events-none"
                />

                <input
                    name="query"
                    value={searchValue}
                    ref={inputRef}
                    onChange={(e) => setSearchValue(e.target.value)}
                    type="text"
                    placeholder="Search something here"
                    className="min-w-0 outline-none flex-1 bg-transparent text-s-8 md:text-s-9 tracking-[-0.02em] text-secondary-400 placeholder:text-secondary-300 "
                />


                {searchValue.length > 0 && (

                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={onClear}
                        className="icon-btn flex h-[30px] w-[30px] md:h-[32px] md:w-[32px] shrink-0 items-center justify-center rounded-[7px] md:rounded-full text-secondary-400 cursor-pointer"
                    >
                        <X className="w-[15px] h-[15px]" aria-hidden="true" />
                    </button>

                )}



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
                    <span className="relative inline-flex">
                        <img
                            src="/header/filter.svg"
                            alt=""
                            aria-hidden="true"
                            className="w-[20px] h-[20px] md:w-[22px] md:h-[22px] pointer-events-none"
                        />
                        {count > 0 && (
                            <span className="absolute -top-[6px] -right-[6px] flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-primary-500 px-[4px] text-[10px] font-bold leading-none text-white ring-2 ring-white">
                                {count}
                            </span>
                        )}
                    </span>

                </button>
            )}
        </form>
    )
}


// Ниже компонента — детали реализации (чистая функция, легко читать и тестировать):
function buildCategorySearchUrl(currentParams: string, rawQuery: string): string {
    const params = new URLSearchParams(currentParams)
    const query = rawQuery.trim()

    if (query) {
        params.set("q", query)
    } else {
        params.delete("q")
    }

    params.delete("limit")
    const qs = params.toString()
    return qs ? `/category?${qs}` : "/category"
}

function getFiltersCount(searchParams: ReadonlyURLSearchParams): number {
    const typeCount = new Set(searchParams.getAll("type").filter(Boolean)).size
    const capacityCount = new Set(searchParams.getAll("capacity").filter(Boolean)).size
    const maxPrice = Number(searchParams.get("maxPrice"))
    const hasMaxPrice = Number.isFinite(maxPrice) && maxPrice > 0 ? 1 : 0

    return (typeCount + capacityCount + hasMaxPrice)
}