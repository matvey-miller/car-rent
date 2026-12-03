export function SearchBarSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="order-last flex w-full items-center gap-[16px] md:order-none md:h-[44px] md:w-auto md:min-w-0 md:max-w-[492px] md:flex-1 md:justify-between md:gap-0 md:rounded-[70px] md:border md:border-secondary-200/80 md:px-[20px]"
        >
            <div className="flex h-[48px] min-w-0 flex-1 items-center gap-[12px] rounded-[10px] border border-secondary-200/80 px-[20px] md:mr-[20px] md:h-auto md:gap-[20px] md:rounded-none md:border-0 md:px-0">
                <div className="skeleton h-[24px] w-[24px] shrink-0" />
                <div className="skeleton h-[16px] w-[140px] max-w-full" />
            </div>

            <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[10px] border border-secondary-200/80 md:h-auto md:w-auto md:rounded-none md:border-0">
                <div className="skeleton h-[24px] w-[24px]" />
            </div>
        </div>
    )
}