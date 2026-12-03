export default function RentalCardSkeleton() {
    return (
        <article className="booking-card relative flex flex-col gap-6 md:flex-row md:items-center md:gap-8 hover:shadow-md transition-shadow bg-white p-4 rounded-[10px]">
            
            {/* Скелетон картинки машины */}
            <div className="w-full md:w-[200px] h-[100px] shrink-0 rounded-[10px] skeleton"></div>

            {/* Скелетон названия и типа */}
            <div className="flex flex-col gap-2 md:w-[220px] shrink-0">
                <div className="h-[24px] w-[70%] rounded-[4px] skeleton"></div>
                <div className="h-[16px] w-[40%] rounded-[4px] skeleton"></div>
            </div>

            {/* Скелетон дат и статуса */}
            <div className="flex-1 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                    <div className="h-[14px] w-[30%] rounded-[4px] skeleton"></div>
                    <div className="h-[18px] w-[60%] rounded-[4px] skeleton"></div>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="h-[14px] w-[30%] rounded-[4px] skeleton"></div>
                    <div className="h-[28px] w-[80px] rounded-[6px] skeleton"></div> {/* Бейдж */}
                </div>
            </div>

            {/* Скелетон кнопки */}
            <div className="w-full md:w-[160px] h-[44px] shrink-0 rounded-[10px] skeleton"></div>
        </article>
    )
}