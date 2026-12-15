export default function PaymentFormSkeleton() {
    return (
        <div
            aria-busy="true"
            aria-label="Loading payment form"
            className="page-container flex flex-col-reverse gap-[32px] my-[32px] xl:flex-row xl:items-start min-h-[800px]"
        >
            <div className="min-w-0 flex-1 flex flex-col gap-[32px]">
                <div className="rounded-[10px] bg-white p-[16px] md:p-[24px] flex flex-col gap-[24px] md:gap-[32px]">
                    <div className="flex justify-between items-start gap-[12px] relative">
                        <div className="flex flex-col gap-[8px]">
                            <div className="h-[24px] md:h-[30px] w-[140px] rounded-[6px] bg-secondary-100 skeleton" />
                            <div className="h-[18px] md:h-[21px] w-[60%] rounded-[6px] bg-secondary-100 skeleton" />
                        </div>
                        <div className="h-[18px] md:h-[21px] w-[20%] rounded-[6px] bg-secondary-100 skeleton shrink-0" />
                    </div>

                    <div className="grid grid-cols-1 gap-y-[24px] md:grid-cols-2 md:gap-x-[32px]">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="flex flex-col gap-[12px]">
                                <div className="h-[20px] w-[100px] rounded-[6px] bg-secondary-100 skeleton" />
                                <div className="h-[56px] w-full rounded-[10px] bg-secondary-100 skeleton" />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex gap-[10px]">
                    <div className="h-[48px] md:h-[56px] w-[124px] md:w-[140px] rounded-[10px] bg-secondary-100 skeleton" />
                </div>
            </div>
        </div>
    )
}