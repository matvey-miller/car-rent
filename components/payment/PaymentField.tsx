import { useFormContext } from "react-hook-form";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { PaymentFormValues } from "../../lib/validations/payment";

import { LucideIcon } from "lucide-react"


interface PaymentFieldProps {
    label: string;
    name: keyof PaymentFormValues;
    placeholder?: string;
    type?: string;
    icon?: LucideIcon;
}

export default function PaymentField({ label, name, placeholder, type = "text", icon: Icon }: PaymentFieldProps) {
    const isPicker = type === "date" || type === "time"
    const { register, formState: { errors } } = useFormContext<PaymentFormValues>()
    const [wrapRef] = useAutoAnimate()

    return (
        <div ref={wrapRef} className="flex flex-col gap-[12px]">
            <div className="flex gap-[5px] items-center">
                {Icon && (<Icon className="field-icon" aria-hidden="true"/>)}
                <label htmlFor={name} className="payment-label">{label}</label>
            </div>


            <div className="relative flex">
                <input
                    id={name}
                    type={type}
                    placeholder={placeholder}
                    {...register(name)}
                    className={`payment-field ${isPicker ? "payment-picker" : ""}`}
                />
                {isPicker && (
                    <img
                        src="/rental-details/arrow-down.svg"
                        alt=""
                        aria-hidden="true"
                        className="w-[16px] h-[16px] absolute right-[24px] top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                )}
            </div>
            {errors[name]?.message && (
                <span className="text-s-10 font-medium text-red-500">
                    {errors[name].message}
                </span>
            )}
        </div>
    )
}