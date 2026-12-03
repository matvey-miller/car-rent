'use client'

import { useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { AlertTriangle } from "lucide-react"

interface CancelBookingModalProps {
    isOpen: boolean;
    isPending?: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function CancelBookingModal({ isOpen, isPending = false, onClose, onConfirm }: CancelBookingModalProps) {
    useEffect(() => {
        if (!isOpen) return

        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        return () => {
            document.body.style.overflow = originalOverflow
        }
    }, [isOpen])

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="cancel-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="cancel-modal-title"
                    onClick={isPending ? undefined : onClose}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-secondary-900/50 backdrop-blur-[2px] p-4"
                >
                    {/* stopPropagation — чтобы клик внутри самой карточки не закрывал окно */}
                    <motion.div
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.95, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 8 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="booking-card w-full max-w-[440px] flex flex-col items-center text-center gap-6"
                    >
                        <div className="w-[56px] h-[56px] rounded-full bg-[#FF4423]/10 flex items-center justify-center text-[#FF4423]">
                            <AlertTriangle className="w-[28px] h-[28px]" aria-hidden="true" />
                        </div>

                        <div className="flex flex-col gap-2">
                            <h3 id="cancel-modal-title" className="text-s-5 font-bold leading-[36px] tracking-[-0.03em] text-secondary-500">
                                Are you sure?
                            </h3>
                            <p className="booking-label">
                                Do you really want to cancel this booking? This action cannot be undone.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 w-full">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isPending}
                                className="btn h-[56px] rounded-[10px] border border-secondary-200 bg-white text-s-8 font-bold tracking-[-0.02em] text-secondary-400 cursor-pointer disabled:opacity-60"
                            >
                                No
                            </button>

                            <button
                                type="button"
                                onClick={onConfirm}
                                disabled={isPending}
                                className="btn h-[56px] rounded-[10px] bg-[#FF4423] text-s-8 font-bold tracking-[-0.02em] text-white cursor-pointer disabled:opacity-60"
                            >
                                {isPending ? "Cancelling..." : "Yes"}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}