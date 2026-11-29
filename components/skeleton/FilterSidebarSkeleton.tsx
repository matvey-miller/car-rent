export default function FilterSidebarSkeleton() {
    return (
        <aside className="hidden lg:flex shrink-0 lg:w-[280px] xl:w-[320px] 2xl:w-[360px] min-h-[1050px] px-[24px] 2xl:px-[32px] py-[32px] flex-col gap-[56px] bg-white border-r border-[#F3F5F7]">
            {[6, 4, 1].map((rows, group) => (
                <div key={group} className="flex flex-col gap-[28px]">
                    <div className="skeleton h-[20px] w-[60px]" />
                    <div className="flex flex-col gap-[32px]">
                        {Array.from({ length: rows }, (_, i) => (
                            <div key={i} className="skeleton h-[24px] w-[160px]" />
                        ))}
                    </div>
                </div>
            ))}
        </aside>
    )
}