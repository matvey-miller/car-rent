import { X } from "lucide-react"

export default function InvalidContract({ contractNumber }: { contractNumber: string }) {
    return (
        <section className="verify-card" role="alert">
            <div className="verify-icon verify-icon-error">
                <X size={40} strokeWidth={3} aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-[8px]">
                <h1 className="text-s-5 font-bold leading-[150%] tracking-[-0.03em] text-secondary-500">Contract is not valid</h1>
                <p className="text-s-8 font-medium leading-[150%] tracking-[-0.02em] text-secondary-300">
                    The contract was not found or may have been forged. Do not hand over the vehicle.
                </p>
            </div>

            <p className="text-s-10 font-medium text-secondary-300">Contract #{contractNumber}</p>
        </section>
    )
}