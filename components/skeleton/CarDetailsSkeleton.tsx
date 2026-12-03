import FilterSidebarSkeleton from "./FilterSidebarSkeleton"
import CarCardsGridSkeleton from "./CarCardsGridSkeleton"

export default function CarDetailSkeleton() {
    return (
        <div className="flex max-w-[1440px] mx-auto w-full" aria-hidden="true">
            <FilterSidebarSkeleton />

            <div className="min-w-0 flex-1 flex flex-col gap-[32px] p-[24px] md:p-[32px]">
                {/* Верхний блок: Галерея + Детали машины */}
                <div className="flex flex-col gap-[24px] md:gap-[32px] xl:flex-row">

                    {/* 1. Скелетон CarGallery: те же классы, что в CarGallery.tsx */}
                    <div className="flex flex-col min-[600px]:flex-row xl:flex-col justify-between gap-[16px] md:gap-[24px] w-full xl:w-[440px] 2xl:w-[492px] xl:shrink-0">
                        <div className="skeleton w-full aspect-[492/360] min-h-[232px] min-[600px]:aspect-auto min-[600px]:flex-1 min-[600px]:min-w-0 min-[600px]:h-[320px] sm:h-[360px] md:h-[400px] xl:flex-none xl:h-[360px]" />
                        <div className="flex flex-row min-[600px]:flex-col xl:flex-row justify-between gap-[16px] md:gap-[20px] 2xl:gap-[24px] w-full min-[600px]:w-[132px] sm:w-[148px] md:w-[168px] xl:w-full shrink-0">
                            {[0, 1, 2].map((i) => <div key={i} className="gallery-thumb skeleton" />)}
                        </div>
                    </div>

                    {/* 2. Скелетон DetailCar */}
                    <div className="detail-car relative">
                        <div>
                            {/* Иконка лайка */}
                            <div className="skeleton absolute top-[24px] right-[24px] w-[24px] h-[24px] rounded-full" />

                            {/* Заголовок + рейтинг */}
                            <div className="flex flex-col gap-[8px]">
                                <div className="skeleton h-[40px] w-[220px]" />
                                <div className="skeleton h-[24px] w-[180px]" />
                            </div>

                            {/* Описание */}
                            <div className="mt-[32px] flex flex-col gap-[12px]">
                                <div className="skeleton h-[24px] w-full" />
                                <div className="skeleton h-[24px] w-full" />
                                <div className="skeleton h-[24px] w-[70%]" />
                            </div>

                            {/* Характеристики */}
                            <div className="mt-[32px] grid grid-cols-2 gap-x-[24px] sm:gap-x-[44px] gap-y-[16px]">
                                {[0, 1, 2, 3].map((i) => (
                                    <div key={i} className="flex justify-between items-center h-[28px]">
                                        <div className="skeleton h-[20px] w-[70px]" />
                                        <div className="skeleton h-[20px] w-[70px]" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Цена + кнопка Rent Now */}
                        <div className="mt-[32px] flex justify-between items-center h-[56px]">
                            <div className="flex flex-col gap-[8px]">
                                <div className="skeleton h-[28px] w-[140px]" />
                                <div className="skeleton h-[18px] w-[80px]" />
                            </div>
                            <div className="skeleton w-[140px] h-[56px] rounded-[4px]" />
                        </div>
                    </div>
                </div>

                {/* 3. Скелетон блока отзывов */}
                <div className="bg-white rounded-[10px] p-[16px] md:p-[24px] flex flex-col gap-[24px]">
                    <div className="flex items-center gap-[12px]">
                        <div className="skeleton h-[28px] w-[100px]" />
                        <div className="skeleton h-[28px] w-[44px] rounded-[4px]" />
                    </div>

                    {[0, 1].map((i) => (
                        <div key={i} className="flex flex-col gap-[16px]">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-[16px]">
                                    <div className="skeleton w-[44px] h-[44px] md:w-[56px] md:h-[56px] rounded-full" />
                                    <div className="flex flex-col gap-[8px]">
                                        <div className="skeleton h-[20px] w-[120px]" />
                                        <div className="skeleton h-[16px] w-[80px]" />
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-[8px]">
                                    <div className="skeleton h-[16px] w-[90px]" />
                                    <div className="skeleton h-[20px] w-[108px]" />
                                </div>
                            </div>
                            <div className="flex flex-col gap-[8px]">
                                <div className="skeleton h-[20px] w-full" />
                                <div className="skeleton h-[20px] w-[80%]" />
                            </div>
                        </div>
                    ))}
                </div>

                {/* 4. Скелетоны секций Recent и Recommendation */}
                {[0, 1].map((section) => (
                    <div key={section} className="flex flex-col gap-[20px]">
                        <div className="cars-category-container">
                            <div className="skeleton h-[24px] w-[140px]" />
                            <div className="skeleton h-[20px] w-[64px]" />
                        </div>
                        <CarCardsGridSkeleton count={3} className="car-cards-carousel" />
                    </div>
                ))}
            </div>
        </div>
    )
}