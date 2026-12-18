import type { ReactNode } from "react"
import { useAutoAnimate } from "@formkit/auto-animate/react"

interface PaymentSectionProps {
    title: string;
    text: string;
    step?: number;
    children: ReactNode;
}

export default function PaymentSection({ title, text, step, children }: PaymentSectionProps) {
    // auto-animate на секции: условные ошибки (submitError в ConfirmationSection) плавно раздвигают соседей
    const [sectionRef] = useAutoAnimate()

    return (
        <section ref={sectionRef} className="rounded-[10px] bg-white p-[16px] md:p-[24px] flex flex-col gap-[24px] md:gap-[32px]">
            <div className="flex justify-between items-start gap-[12px]">
                <div className="flex flex-col gap-[4px] min-w-0">
                    <h2 className="text-s-8 md:text-s-6 font-bold leading-[24px] md:leading-[30px] tracking-[-0.02em] text-secondary-500">{title}</h2>
                    <p className="text-s-10 md:text-s-9 font-medium leading-[18px] md:leading-[21px] tracking-[-0.02em] text-secondary-300">{text}</p>
                </div>
                {step && (
                    <span className="text-s-10 md:text-s-9 font-medium leading-[18px] md:leading-[21px] tracking-[-0.02em] text-secondary-300 shrink-0">
                        Step {step} of 3
                    </span>
                )}
            </div>

            {children}
        </section>
    )
}