import { CloudOff } from "lucide-react"

export default function ContractUnavailable({ contractNumber }: { contractNumber: string }) {
    return (
        <section className="verify-card" role="alert">
            <div className="verify-icon verify-icon-neutral">
                <CloudOff size={40} strokeWidth={2.5} aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-[8px]">
                <h1 className="text-s-5 font-bold leading-[150%] tracking-[-0.03em] text-secondary-500">Couldn&apos;t load the contract</h1>
                <p className="text-s-8 font-medium leading-[150%] tracking-[-0.02em] text-secondary-300">
                    Something went wrong on our side. This doesn&apos;t mean the contract is invalid. Please try again in a moment.
                </p>
            </div>

            <p className="text-s-10 font-medium text-secondary-300">Contract #{contractNumber}</p>
        </section>
    )
}