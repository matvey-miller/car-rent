import { useFormContext } from "react-hook-form"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import type { LucideIcon } from "lucide-react"
import type { PaymentFormValues } from "../../lib/validations/payment"

interface PaymentSelectProps {
    label: string
    name: keyof PaymentFormValues
    placeholder: string
    options: readonly string[]
    icon?: LucideIcon
}

export default function PaymentSelect({ label, name, placeholder, options, icon: Icon }: PaymentSelectProps) {
    const { register, formState: { errors } } = useFormContext<PaymentFormValues>()
    const [wrapRef] = useAutoAnimate()

    return (
        <div ref={wrapRef} className="flex flex-col gap-[12px]">
            <div className="flex gap-[5px] items-center">
                {Icon && <Icon className="field-icon" aria-hidden="true" />}
                <label htmlFor={name} className="payment-label">{label}</label>
            </div>

            <div className="relative">
                <select
                    id={name}
                    defaultValue=""
                    {...register(name)}
                    className="payment-field payment-select"
                >
                    <option value="" disabled>{placeholder}</option>
                    {options.map((option) => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                </select>
                <img
                    src="/rental-details/arrow-down.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-[16px] h-[16px] absolute right-[24px] top-1/2 -translate-y-1/2 pointer-events-none"
                />
            </div>
            {errors[name]?.message && (
                <span className="text-s-10 font-medium text-red-500">
                    {errors[name].message}
                </span>
            )}
        </div>
    )
}