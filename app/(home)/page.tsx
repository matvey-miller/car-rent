import AdvertisementSection from "../../components/advertisment/AdvertisementSection"
import RentalDetailsSection from "../../components/rental-details/RentalDetailsSection"
import CarsCategorySection from "../../components/car/CarCategorySection"
import SpecificCarCardsList from "../../components/car/SpecificCarCardsList"
import ShowMoreSection from "../../components/ui/ShowMoreSection"
import { getCarsCount } from "../../lib/api"
import { Suspense } from "react"
import CarCardsGridSkeleton from "../../components/skeleton/CarCardsGridSkeleton"

async function WaitingForTotalInfo() {
    const total = await getCarsCount()
    return <ShowMoreSection href="/category" total={total}/>
}


export default function Home() {
    return(
        <div className="flex flex-col gap-[32px] my-[24px] md:my-[32px]">
            <div className="page-container flex flex-col gap-[32px]">

                <AdvertisementSection/>
                <Suspense fallback={<div className="w-full h-[272px] xl:h-[132px] bg-secondary-100 rounded-[10px]"></div>}>
                    <RentalDetailsSection/>
                </Suspense>
                
                <CarsCategorySection title="Popular Car" action={{buttonLabel: "View All", href: "/category?category=popular"}} className="mt-[4px]"/>

                <Suspense fallback={<CarCardsGridSkeleton count={4} columns={4} />}>
                    <SpecificCarCardsList category="popular" limit={4} className="car-cards-container-wide car-cards-carousel"/>
                </Suspense>

                <CarsCategorySection title="Recomendation Car"/>

                <Suspense fallback={<CarCardsGridSkeleton count={8} columns={4} />}>
                    <SpecificCarCardsList category="recommended" limit={8} className="car-cards-container-wide car-cards-mobile-5"/>
                </Suspense>
                
                <Suspense fallback={<div className='h-[44px] w-full my-[16px] md:my-[32px]'/>}>
                    <WaitingForTotalInfo/>
                </Suspense>
                    
            </div>
        </div>
    )
}