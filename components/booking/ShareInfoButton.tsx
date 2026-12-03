'use client'

import { useRef, useState } from "react"
import { Check, Share2, XCircle } from "lucide-react"

const SHARE_FEEDBACK_MS = 1500

type ShareStatus = "idle" | "copied" | "error"

const shareButtonStyles: Record<ShareStatus, string> = {
    idle: "border-secondary-200 text-secondary-400",
    copied: "border-emerald-500 bg-emerald-50 text-emerald-700",
    error: "border-[#FF4423] bg-[#FF4423]/10 text-[#FF4423]",
}

interface ShareInfoButtonProps {
    title: string;
    text: string;
    url: string;
}

export default function ShareInfoButton({ title, text, url }: ShareInfoButtonProps) {
    const [shareStatus, setShareStatus] = useState<ShareStatus>("idle")
    const shareTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    function triggerShareFeedback(nextStatus: Exclude<ShareStatus, "idle">) {
        if (shareTimerRef.current) {
            clearTimeout(shareTimerRef.current)
        }

        setShareStatus(nextStatus)
        shareTimerRef.current = setTimeout(() => {
            setShareStatus("idle")
            shareTimerRef.current = null
        }, SHARE_FEEDBACK_MS)
    }

    async function handleShare() {
        const isTouchDevice = window.matchMedia("(pointer: coarse)").matches
        const hasSharePanel = typeof navigator.share === "function"
        const shouldUseSharePanel = isTouchDevice && hasSharePanel

        if (shouldUseSharePanel) {
            try {
                await navigator.share({ title, text, url })
                return
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return
                }
            }
        }

        if (typeof navigator?.clipboard?.writeText === "function") {
            try {
                await navigator.clipboard.writeText(`${title}\n${text}\n${url}`)
                triggerShareFeedback("copied")
                return
            } catch {
                triggerShareFeedback("error")
                return
            }
        }

        triggerShareFeedback("error")
    }

    return (
        <button
            type="button"
            onClick={handleShare}
            aria-live="polite"
            className={`btn booking-btn border transition-colors ${shareButtonStyles[shareStatus]}`}
        >
            {shareStatus === "copied" && (
                <>
                    <Check className="w-[20px] h-[20px]" aria-hidden="true" />
                    Copied
                </>
            )}
            {shareStatus === "error" && (
                <>
                    <XCircle className="w-[20px] h-[20px]" aria-hidden="true" />
                    Unable to share
                </>
            )}
            {shareStatus === "idle" && (
                <>
                    <Share2 className="w-[20px] h-[20px]" aria-hidden="true" />
                    Share Info
                </>
            )}
        </button>
    )
}