import CarCategorySection from "../../components/car/CarCategorySection"
import ProfileCard from "../../components/profile/ProfileCard"
import SignOutButton from "../../components/profile/SignOutButton"
import { Suspense } from "react"
import FavoriteCars from "../../components/profile/FavoriteCars"
import RecentCars from "../../components/profile/RecentCars"
import RentalsSection from "../../components/profile/RentalsSection"
import TopProgressBar from "../../components/ui/TopProgressBar"

export default function ProfilePage() {
    return (
        <div className="page-container flex flex-col gap-[32px] my-[32px]">
            {/* Карточка профиля: размер известен, поэтому обычный скелетон */}
            <Suspense fallback={<div className="h-[279px] skeleton rounded-[10px]"></div>}>
                <ProfileCard />
            </Suspense>

            {/* Всё, что ниже, живёт в ОДНОЙ границе Suspense и появляется разом.
                Количество аренд заранее неизвестно (0, 1 или N), поэтому раздельные
                fallback'и давали скачки. Плейсхолдер держит высоту, .fade-in плавно открывает контент */}
            <Suspense fallback={<div className="relative min-h-[480px]"><TopProgressBar /></div>}>
                <div className="flex flex-col gap-[32px] fade-in">
                    <RentalsSection />

                    <section className="flex flex-col gap-[32px] md:gap-[20px]">
                        <CarCategorySection title="Favorite Cars" action={{ buttonLabel: "View All", href: "/profile/favorites" }} />
                        <FavoriteCars />
                    </section>

                    <section className="flex flex-col gap-[32px] md:gap-[20px]">
                        <CarCategorySection title="Recent Cars" action={{ buttonLabel: "View All", href: "/profile/recent" }} />
                        <RecentCars />
                    </section>

                    <SignOutButton />
                </div>
            </Suspense>
        </div>
    )
}