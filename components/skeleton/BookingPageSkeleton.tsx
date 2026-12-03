export default function BookingPageSkeleton() {
    return (
        <div className="flex flex-col gap-6" aria-hidden="true">
            {/* Скелетон Header */}
            <div className="h-[109px] w-full skeleton rounded-[10px]" />

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                {/* Левая колонка */}
                <div className="flex flex-col gap-6 lg:flex-1 min-w-0 w-full">
                    <div className="h-[639px] w-full skeleton rounded-[10px]" />
                    <div className="h-[147px] w-full skeleton rounded-[10px]" />
                </div>

                {/* Правая колонка */}
                <div className="flex flex-col gap-6 lg:w-[420px] lg:shrink-0 w-full">
                    <div className="h-[319px] w-full skeleton rounded-[10px]" />
                    <div className="h-[351px] w-full skeleton rounded-[10px]" />
                </div>
            </div>
        </div>
    )
}