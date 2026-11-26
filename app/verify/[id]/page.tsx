import VerifiedContract from "../../../components/verify/VerifiedContract"
import InvalidContract from "../../../components/verify/InvalidContract"
import { Suspense } from "react"
import { RentalTransaction } from "../../../data/rentals"
import { generateContractSignature, getRentalForContractVerifying, requireCar } from "../../../lib/api"
import ContractUnavailable from "../../../components/verify/ContractUnavailable"

interface VerifyPageProps {
    params: Promise<{ id: string }>,
    searchParams: Promise<{ sig?: string }>
}

export default async function VerifyPage({ params, searchParams, }: VerifyPageProps) {

    return (
        <div className="flex justify-center px-[16px] py-[48px]">
            <Suspense fallback={<div>SKELTON</div>}>
                <VerifyPageAnswer params={params} searchParams={searchParams} />
            </Suspense>
        </div>
        
    )


}

async function VerifyPageAnswer({ params, searchParams }: VerifyPageProps) {
    const { id } = await params
    const { sig } = await searchParams
    try {
        const rental: RentalTransaction | null = await getRentalForContractVerifying(id)

        if (!rental || !sig || rental.status === "cancelled") {
            return (
                <InvalidContract contractNumber={id} />
            )
        }

        const ourSig: string = generateContractSignature(rental)

        if (ourSig !== sig) {
            return (
                <InvalidContract contractNumber={id} />
            )
        }

        const car = await requireCar(rental.carId)


        return (
            <VerifiedContract
                contractNumber={id}
                renterName={rental.clientName}
                carName={car.name}
                totalPaid={rental.totalPrice}
            />
        )
    } catch {
        //если контракт загрузить просто не получилось и вышла ошибка
        return (
            <ContractUnavailable contractNumber={id} />
        )
    }
    
}   