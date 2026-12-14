import { Suspense } from "react"
import { notFound } from "next/navigation"
import FilterSidebar from "../../../components/filter/FilterSideBar"
import DetailCar from "../../../components/car/DetailCar"
import CarGallery from "../../../components/car/CarGallery"
import { getUserData } from "../../../lib/user"
import ReviewsSection from "../../../components/reviews/ReviewsSection"
import { getCar, getReviews, getCars, getCarsByIds } from "../../../lib/api"
import CarCategorySection from "../../../components/car/CarCategorySection"
import CarCardsGrid from "../../../components/car/CarCardsGrid"
import RecentTracker from "../../../components/car/RecentTracker"
import CarDetailsSkeleton from "../../../components/skeleton/CarDetailsSkeleton"
import ReviewsSectionSkeleton from "../../../components/skeleton/ReviewSectionSkeleton"
import { Metadata } from "next"
import FiltersProvider from "../../../components/providers/FiltersProvider"


//--------------------------------Meta Data (SEO)--------------------------
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const id = (await params).id
    const carData = await getCar(id)
    if (!carData) {
        return { title: "Not found" }
    }

    return {
        title: carData.name,
        description: carData.description,
    }

}



export default function CarDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <Suspense fallback={<CarDetailsSkeleton />}>
            <CarDetailsContent params={params} />
        </Suspense>
    )
}

async function CarDetailsContent({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    // Независимые запросы идут параллельно: HTML с картинкой машины отдаётся быстрее
    const [car, reviews, userData, recommendedCars] = await Promise.all([
        getCar(id),
        getReviews(id),
        getUserData(),
        getCars("recommended", 4),
    ])
    if (!car) notFound()

    const rating = reviews.length
        ? Math.round(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length)
        : 0

    // Берем историю юзера (или [] для гостей), убираем текущую машину, берем 3 штуки
    const recentIdsList = (userData?.recentCars || [])
        .filter((recentId) => recentId !== id)
        .slice(0, 3)

    const recentCars = await getCarsByIds(recentIdsList)

    const recentParams = new URLSearchParams(recentIdsList.map((recentId) => ["id", recentId]))


    return (
        <div className="flex max-w-[1440px] mx-auto w-full fade-in">
            <FiltersProvider>
                <FilterSidebar />
            </FiltersProvider>
            

            <div className="min-w-0 flex-1 flex flex-col gap-[32px] p-[24px] md:p-[32px]">
                <RecentTracker carId={id} />

                {/* до 1280 галерея и карточка друг под другом, от 1280 — рядом */}
                <div className="flex flex-col gap-[24px] md:gap-[32px] xl:flex-row xl:items-stretch">
                    <CarGallery car={car} />
                    <DetailCar car={car} rating={rating} reviewsCount={reviews.length} />
                </div>

                <Suspense fallback={<ReviewsSectionSkeleton />}>
                    <ReviewsSection carId={id} reviews={reviews} />
                </Suspense>

                {recentCars.length > 0 && (
                    <section className="flex flex-col gap-[24px] md:gap-[20px]">
                        <CarCategorySection title="Recent Car" action={{ buttonLabel: "View All", href: `/category?${recentParams}` }} />
                        <CarCardsGrid cars={recentCars} className="car-cards-carousel" />
                    </section>
                )}

                <section className="flex flex-col gap-[24px] md:gap-[20px]">
                    <CarCategorySection title="Recomendation Car" action={{ buttonLabel: "View All", href: "/category?category=recommended" }} />
                    <CarCardsGrid cars={recommendedCars.filter((c) => c.id !== id).slice(0, 3)} className="car-cards-carousel" />
                </section>
            </div>
        </div>
    )
}