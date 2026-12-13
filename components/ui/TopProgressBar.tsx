interface TopProgressBarProps {
    position?: "top" | "bottom"
}

export default function TopProgressBar({ position = "top" }: TopProgressBarProps) {
    return (
        <div
            className={position === "bottom" ? "top-progress top-progress-bottom" : "top-progress"}
            aria-hidden="true"
        />
    )
}