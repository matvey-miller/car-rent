import CarCategorySection from "../../components/car/CarCategorySection"
import ProfileCard from "../../components/profile/ProfileCard"
import SignOutButton from "../../components/profile/SignOutButton"
import { Suspense } from "react"
import FavoriteCars from "../../components/profile/FavoriteCars"
import RecentCars from "../../components/profile/RecentCars"
import CarCardsGridSkeleton from "../../components/skeleton/CarCardsGridSkeleton"
import RentalCardSkeleton from "../../components/skeleton/RentalCardSkeleton"
import RentalsSection from "../../components/profile/RentalsSection"

export default function ProfilePage() {
    return (
        <div className="page-container flex flex-col gap-[32px] my-[32px]">
            {/* Карточка профиля */}
            <Suspense fallback={<div className="h-[279px] skeleton rounded-[10px]"></div>}>
                <ProfileCard />
            </Suspense>

            {/* Активные/предстоящие и завершенные аренды (две секции друг под другом) */}
            <Suspense
                fallback={
                    <section className="flex flex-col gap-[20px]">
                        <CarCategorySection title="Active & Upcoming Rentals" />
                        <div className="flex flex-col gap-[16px]">
                            <RentalCardSkeleton />
                            <RentalCardSkeleton />
                        </div>
                    </section>
                }
            >
                <RentalsSection />
            </Suspense>

            {/* Избранное */}
            <section className="flex flex-col gap-[32px] md:gap-[20px]">
                <CarCategorySection title="Favorite Cars" action={{ buttonLabel: "View All", href: "/profile/favorites" }} />
                <Suspense fallback={<CarCardsGridSkeleton count={4} columns={4} />}>
                    <FavoriteCars />
                </Suspense>
            </section>

            {/* Недавние */}
            <section className="flex flex-col gap-[32px] md:gap-[20px]">
                <CarCategorySection title="Recent Cars" action={{ buttonLabel: "View All", href: "/profile/recent" }} />
                <Suspense fallback={<CarCardsGridSkeleton count={4} columns={4} />}>
                    <RecentCars />
                </Suspense>
            </section>

            <SignOutButton />
        </div>
    )
}