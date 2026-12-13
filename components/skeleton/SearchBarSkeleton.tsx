export function SearchBarSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="order-last flex w-full items-center gap-[10px] md:order-none md:h-[42px] md:w-auto md:min-w-0 md:max-w-[492px] md:flex-1 md:justify-between md:gap-[8px] md:rounded-[70px] md:border md:border-secondary-200/80 md:pl-[18px] md:pr-[5px]"
        >
            <div className="flex h-[40px] min-w-0 flex-1 items-center gap-[8px] rounded-[10px] border border-secondary-200/80 pl-[12px] pr-[4px] sm:pl-[16px] md:h-full md:gap-[12px] md:rounded-none md:border-0 md:px-0">
                <div className="skeleton h-[18px] w-[18px] sm:h-[20px] sm:w-[20px] shrink-0" />
                <div className="skeleton h-[14px] w-[140px] max-w-full" />
                <div className="skeleton ml-auto h-[30px] w-[30px] shrink-0 rounded-[7px] md:h-[32px] md:w-[32px] md:rounded-full" />
            </div>
        </div>
    )
}