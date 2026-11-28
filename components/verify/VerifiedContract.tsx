import { Check } from "lucide-react"

interface VerifiedContractProps {
    contractNumber: string;
    renterName: string;
    carName: string;
    totalPaid: number;
    isCompleted?: boolean;
}

export default function VerifiedContract({
    contractNumber,
    renterName,
    carName,
    totalPaid,
    isCompleted = false,
}: VerifiedContractProps) {
    const details = [
        { label: "Status", value: isCompleted ? "Completed (Archived)" : "Active / Upcoming" },
        { label: "Renter", value: renterName },
        { label: "Vehicle", value: carName },
        { label: "Total paid", value: `$${totalPaid.toFixed(2)} USD` },
    ]

    return (
        <section className="verify-card" role="status">
            <div className={`verify-icon ${isCompleted ? "verify-icon-neutral" : "verify-icon-success"}`}>
                <Check size={40} strokeWidth={3} aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-[8px]">
                <h1 className="text-s-5 font-bold leading-[150%] tracking-[-0.03em] text-secondary-500">
                    {isCompleted ? "Contract is completed" : "Contract is valid"}
                </h1>
                <p className="text-s-8 font-medium leading-[150%] tracking-[-0.02em] text-secondary-300">
                    {isCompleted
                        ? "This rental period has already ended. Vehicle handover is closed."
                        : "Paid and confirmed. You can hand over the vehicle."}
                </p>
            </div>

            <dl className="w-full flex flex-col gap-[16px] p-[24px] rounded-[10px] bg-bg-color">
                {details.map((item) => (
                    <div key={item.label} className="flex justify-between items-center gap-[16px]">
                        <dt className="text-s-9 font-medium tracking-[-0.02em] text-secondary-300">{item.label}</dt>
                        <dd className="text-s-8 font-semibold tracking-[-0.02em] text-secondary-500 text-right">{item.value}</dd>
                    </div>
                ))}
            </dl>

            <p className="text-s-10 font-medium text-secondary-300">Contract #{contractNumber}</p>
        </section>
    )
}