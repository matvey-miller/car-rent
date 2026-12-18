'use client'
import { motion } from "framer-motion"
import { Check } from "lucide-react"

interface StepItem {
    step: number
    label: string
}

const STEPS: readonly StepItem[] = [
    { step: 1, label: "Billing Info" },
    { step: 2, label: "Rental Info" },
    { step: 3, label: "Payment" },
]


export default function PaymentStepper({ currentStep }: { currentStep: number }) {
    return (
        <nav
            aria-label="Checkout progress"
            className="w-full rounded-[10px] bg-white px-[20px] py-[16px] md:px-[32px] md:py-[20px]"
        >
            <ol className="flex items-start w-full">
                {STEPS.map((item, index) => {
                    const isLast = index === STEPS.length - 1
                    const isCompleted = item.step < currentStep
                    const isCurrent = item.step === currentStep

                    return (
                        <li
                            key={item.step}
                            aria-current={isCurrent ? "step" : undefined}
                            className={`flex items-start ${isLast ? "shrink-0" : "flex-1"}`}
                        >
                            {/* Узел шага: кружок + подпись (только md+) */}
                            <div className="flex flex-col items-center gap-[8px] shrink-0 md:w-[96px]">
                                <div
                                    className={`w-[32px] h-[32px] md:w-[36px] md:h-[36px] rounded-full flex items-center justify-center text-s-10 md:text-s-9 font-bold transition-colors duration-200 ${isCompleted
                                        ? "bg-primary-500 text-white"
                                        : isCurrent
                                            ? "bg-primary-500 text-white ring-4 ring-primary-100"
                                            : "bg-bg-color text-secondary-300 border border-secondary-200"
                                        }`}
                                >
                                    {isCompleted ? (
                                        <Check className="w-[20px] h-[20px]" strokeWidth={2.5} aria-hidden="true" />
                                    ) : (
                                        item.step
                                    )}
                                </div>

                                <span
                                    className={`hidden md:block text-center text-s-9 leading-[21px] tracking-[-0.02em] whitespace-nowrap transition-colors duration-200 ${isCurrent || isCompleted
                                        ? "font-semibold text-secondary-500"
                                        : "font-medium text-secondary-300"
                                        }`}
                                >
                                    {item.label}
                                </span>
                            </div>

                            {/* Трек соединительной шкалы */}
                            {!isLast && (
                                <div
                                    aria-hidden="true"
                                    className="flex-1 h-[32px] md:h-[36px] flex items-center px-[8px] md:px-[16px]"
                                >
                                    <div className="relative w-full h-[3px] rounded-full bg-secondary-100 overflow-hidden">
                                        <motion.div
                                            initial={false}
                                            animate={{ scaleX: isCompleted ? 1 : 0 }}
                                            transition={{ duration: 0.35, ease: "easeOut" }}
                                            className="w-full h-full bg-primary-500 rounded-full origin-left"
                                        />
                                    </div>


                                </div>

                            )}
                        </li>
                    )
                })}
            </ol>
        </nav>
    )
}