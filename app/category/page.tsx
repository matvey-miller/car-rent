import { Suspense } from "react"
import FilterSidebar from "../../components/filter/FilterSideBar"
import FilterDrawer from "../../components/filter/FilterDrawer"
import RentalDetailsSection from "../../components/rental-details/RentalDetailsSection"
import CarCardsGrid from "../../components/car/CarCardsGrid"
import ShowMoreSection from "../../components/ui/ShowMoreSection"
import { getCarsPage, CARS_PER_PAGE } from "../../lib/api"
import { categoryUrl } from "../../lib/utils"
import CatalogPendingArea from "../../components/filter/CatalogPendingArea"
import CarCardsGridSkeleton from "../../components/skeleton/CarCardsGridSkeleton"
import FilterSidebarSkeleton from "../../components/skeleton/FilterSidebarSkeleton"
import FiltersProvider from "../../components/providers/FiltersProvider"

interface CategoryPageProps {
    searchParams: Promise<{
        limit?: string;
        type?: string | string[];
        capacity?: string | string[];
        maxPrice?: string;
        category?: string;
        id?: string | string[];
        q?: string;
        puCity?: string;
        doCity?: string;
        puDate?: string;
        puTime?: string;
        doDate?: string;
        doTime?: string;
    }>;
}

function toArray(value?: string | string[]): string[] {
    return Array.isArray(value) ? value : value ? [value] : []
}

export default function CategoryPage({ searchParams }: CategoryPageProps) {
    return (
        <div className="flex max-w-[1440px] mx-auto w-full">
            <Suspense>
                <FiltersProvider>
                    <Suspense fallback={<FilterSidebarSkeleton />}>
                        <FilterSidebar />
                    </Suspense>

                    <Suspense fallback={null}>
                        <FilterDrawer />
                    </Suspense>
                </FiltersProvider>
            </Suspense>



            <div className="min-w-0 flex-1 flex flex-col gap-[32px] md:gap-[36px] p-[24px] md:p-[32px]">
                <Suspense fallback={<div className="w-full h-[272px] xl:h-[132px] bg-secondary-100 rounded-[10px]"></div>}>
                    <RentalDetailsSection compact />
                </Suspense>

                <CatalogPendingArea>
                    <Suspense fallback={
                        <>
                            <CarCardsGridSkeleton count={CARS_PER_PAGE} />
                            <div className="h-[44px] my-[32px]" />
                        </>
                    }>
                        <CategoryCars searchParams={searchParams} />
                    </Suspense>
                </CatalogPendingArea>
            </div>
        </div>
    )
}

async function CategoryCars({ searchParams }: CategoryPageProps) {
    const rawParams = await searchParams
    const {
        limit, type, capacity, maxPrice: maxPriceParam, category: categoryParam,
        id, q, puCity: puCityParam, doCity: doCityParam, puDate, puTime, doDate, doTime
    } = rawParams

    const count = Math.max(Number(limit) || CARS_PER_PAGE, CARS_PER_PAGE)
    const types = toArray(type)
    const capacities = toArray(capacity)
    const maxPrice = Number(maxPriceParam) > 0 ? Number(maxPriceParam) : undefined
    const category = categoryParam === "popular" || categoryParam === "recommended" ? categoryParam : undefined
    const ids = toArray(id)

    const getStr = (val?: string | string[]) => typeof val === 'string' ? val : Array.isArray(val) ? val[0] : undefined

    const searchQuery = getStr(q)
    const puCity = getStr(puCityParam)
    const doCity = getStr(doCityParam)
    const puD = getStr(puDate)
    const puT = getStr(puTime)
    const doD = getStr(doDate)
    const doT = getStr(doTime)

    const dateRange = (puD && puT && doD && doT)
        ? { start: `${puD}T${puT}`, end: `${doD}T${doT}` }
        : undefined

    const { cars, total } = await getCarsPage(count, {
        types,
        capacities,
        maxPrice,
        category,
        ids,
        q: searchQuery,
        puCity,
        doCity,
        dateRange,
    })

    // Автоматически переносим все текущие параметры из URL и обновляем только limit
    const nextParams = new URLSearchParams()
    for (const [key, value] of Object.entries(rawParams)) {
        toArray(value).forEach((v) => nextParams.append(key, v))
    }
    nextParams.set("limit", String(count + CARS_PER_PAGE))

    return (
        <>
            <CarCardsGrid cars={cars} />

            <ShowMoreSection
                href={cars.length < total ? categoryUrl(nextParams) : undefined}
                total={total}
                keepScroll
            />
        </>
    )
}
