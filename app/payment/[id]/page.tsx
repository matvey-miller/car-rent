import { notFound } from "next/navigation"
import { Suspense } from "react"
import PaymentForm from "../../../components/payment/PaymentForm"
import RentalSummary from "../../../components/payment/RentalSummary"
import PaymentFormSkeleton from "../../../components/skeleton/PaymentFormSkeleton"
import { getCar } from "../../../lib/api"
import PromoCodeProvider from "../../../components/providers/PromoCodeProvider"
import PaymentStepper from "../../../components/payment/PaymentStepper"

export default async function PaymentPage({ params }: { params: Promise<{ id: string }> }) {

    return (
        <PromoCodeProvider>
            <Suspense fallback={<PaymentFormSkeleton />}>
                <PaymentForm>
                    <Suspense fallback={<div className="w-full xl:w-[492px] h-[546px] rounded-[10px] bg-secondary-100 p-[32px] flex flex-col gap-[24px] skeleton"></div>}>
                        <RentalSummaryWrapper params={params} />
                    </Suspense>
                </PaymentForm>
            </Suspense>
        </PromoCodeProvider>
            


    )
}

async function RentalSummaryWrapper({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params // <-- Распаковываем здесь
    const car = await getCar(id)

    if (!car) notFound()

    return <RentalSummary car={car} />
}
