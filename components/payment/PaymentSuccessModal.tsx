'use client'

import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, Check } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

const REDIRECT_SECONDS = 10

interface PaymentSuccessModalProps {
    isOpen: boolean
    onContinue: () => void
}

export default function PaymentSuccessModal({ isOpen, onContinue }: PaymentSuccessModalProps) {
    const [mounted, setMounted] = useState(false)
    const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS)
    const [isRedirecting, setIsRedirecting] = useState(false)

    const onContinueRef = useRef(onContinue)
    onContinueRef.current = onContinue

    const hasRedirectedRef = useRef(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    function triggerRedirect() {
        if (hasRedirectedRef.current) return
        hasRedirectedRef.current = true
        setIsRedirecting(true)
        onContinueRef.current()
    }

    useEffect(() => {
        if (!isOpen) return

        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        return () => {
            document.body.style.overflow = prevOverflow
        }
    }, [isOpen])

    useEffect(() => {
        if (!isOpen) {
            setSecondsLeft(REDIRECT_SECONDS)
            setIsRedirecting(false)
            hasRedirectedRef.current = false
            return
        }

        if (secondsLeft <= 0) {
            triggerRedirect()
            return
        }

        const id = setTimeout(() => {
            setSecondsLeft((prev) => prev - 1)
        }, 1000)

        return () => clearTimeout(id)
    }, [isOpen, secondsLeft])

    if (!mounted) return null

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-secondary-900/60 backdrop-blur-[2px] p-[20px]"
                >
                    <motion.div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="payment-success-title"
                        aria-describedby="payment-success-desc"
                        initial={{ opacity: 0, scale: 0.94, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="w-full max-w-[440px] rounded-[10px] bg-white p-[24px] md:p-[32px] flex flex-col items-center text-center gap-[20px] shadow-xl"
                    >
                        <div
                            aria-hidden="true"
                            className="w-[72px] h-[72px] rounded-full bg-[#DDF7E8] text-[#0E9F5B] flex items-center justify-center"
                        >
                            <Check className="w-[36px] h-[36px]" strokeWidth={2.5} />
                        </div>

                        <div className="flex flex-col gap-[8px]">
                            <h2
                                id="payment-success-title"
                                className="text-s-6 md:text-s-5 font-bold leading-[28px] md:leading-[32px] tracking-[-0.02em] text-secondary-500"
                            >
                                Payment Successful!
                            </h2>
                            <p
                                id="payment-success-desc"
                                className="text-s-9 font-medium leading-[21px] tracking-[-0.02em] text-secondary-300"
                            >
                                Your rental has been created. You can view your booking details and contract in your profile.
                            </p>
                        </div>

                        <div className="w-full flex flex-col gap-[12px] mt-[4px]">
                            <button
                                type="button"
                                onClick={triggerRedirect}
                                disabled={isRedirecting}
                                className="btn w-full h-[48px] md:h-[52px] gap-[8px] rounded-[10px] bg-primary-500 text-s-9 md:text-s-8 font-bold tracking-[-0.02em] text-white disabled:opacity-60 cursor-pointer"
                            >
                                <span>{isRedirecting ? "Redirecting..." : "Go to Profile"}</span>
                                {!isRedirecting && <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />}
                            </button>

                            <span className="text-s-10 font-medium text-secondary-300">
                                {isRedirecting
                                    ? "Opening your profile..."
                                    : `Redirecting to your profile in ${secondsLeft}s...`}
                            </span>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    )
}