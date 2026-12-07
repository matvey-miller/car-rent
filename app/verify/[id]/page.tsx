import VerifiedContract from "../../../components/verify/VerifiedContract"
import InvalidContract from "../../../components/verify/InvalidContract"
import { Suspense } from "react"
import { connection } from "next/server"
import { RentalTransaction } from "../../../data/rentals"
import { generateContractSignature, getRentalForContractVerifying } from "../../../lib/api"
import ContractUnavailable from "../../../components/verify/ContractUnavailable"
import VerifySkeleton from "../../../components/skeleton/VerifySkeleton"
import {requireCar} from "../../../lib/requires"

interface VerifyPageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ sig?: string }>;
}

export default async function VerifyPage({ params, searchParams }: VerifyPageProps) {
    return (
        <div className="flex justify-center px-[16px] py-[48px]">
            <Suspense fallback={<VerifySkeleton />}>
                <VerifyPageAnswer params={params} searchParams={searchParams} />
            </Suspense>
        </div>
    )
}

async function VerifyPageAnswer({ params, searchParams }: VerifyPageProps) {
    // Указываем Next.js 16, что компонент зависит от текущего времени запроса (Date.now)
    await connection()

    const { id } = await params
    const { sig } = await searchParams
    try {
        const rental: RentalTransaction | null = await getRentalForContractVerifying(id)

        if (!rental || !sig || rental.status === "cancelled") {
            return <InvalidContract contractNumber={id} />
        }

        const ourSig: string = generateContractSignature(rental)

        if (ourSig !== sig) {
            return <InvalidContract contractNumber={id} />
        }

        const car = await requireCar(rental.carId)
        const isCompleted = Date.now() > new Date(rental.dropOffDate).getTime()

        return (
            <VerifiedContract
                contractNumber={id}
                renterName={rental.clientName}
                carName={car.name}
                totalPaid={rental.totalPrice}
                isCompleted={isCompleted}
            />
        )
    } catch {
        return <ContractUnavailable contractNumber={id} />
    }
}