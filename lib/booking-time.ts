import type { BookingStatus } from "../data/booking"

export interface TimeState {
    progress: number;
    timeLabel: string;
    timePrefix?: string;
    timeValue?: string;
    timeSuffix?: string;
    lateFee?: number;
    lateTime?: string;
}

// 1. Вычисляет реальный статус по текущему времени
export function getLiveStatus(
    pickUpISO: string,
    dropOffISO: string,
    serverStatus: BookingStatus
): BookingStatus {
    if (serverStatus === "cancelled" || serverStatus === "overdue") {
        return serverStatus
    }

    const now = Date.now()
    const start = new Date(pickUpISO).getTime()
    const end = new Date(dropOffISO).getTime()

    if (now < start) return "upcoming"
    if (now >= start && now <= end) return "active"
    return "completed"
}

// 2. Считает прогресс-бар, текст таймера и штрафы
export function calculateTimeState(
    pickUpISO: string,
    dropOffISO: string,
    status: BookingStatus,
    pricePerDay: number
): TimeState {
    if (status === "cancelled") {
        return { progress: 0, timeLabel: "Booking cancelled" }
    }
    if (status === "completed") {
        return { progress: 100, timeLabel: "Rental completed" }
    }

    const now = Date.now()
    const start = new Date(pickUpISO).getTime()
    const end = new Date(dropOffISO).getTime()

    // Аренда еще не началась
    if (now < start) {
        const duration = formatDuration(start - now)
        return {
            progress: 0,
            timeLabel: `Starts in ${duration}`,
            timePrefix: "Starts in ",
            timeValue: duration,
        }
    }

    // Аренда активна прямо сейчас
    if (now >= start && now <= end) {
        const totalDuration = Math.max(end - start, 1)
        const progress = Math.min(100, Math.max(0, Math.round(((now - start) / totalDuration) * 100)))
        const duration = formatDuration(end - now)

        return {
            progress,
            timeLabel: `${duration} left`,
            timeValue: duration,
            timeSuffix: " left",
        }
    }

    // Время вышло (просрочка)
    if (status === "overdue") {
        const lateMs = now - end
        const lateHours = Math.ceil(lateMs / (1000 * 60 * 60))
        const hourlyPenalty = Math.round((pricePerDay / 24) * 1.5 * 100) / 100

        return {
            progress: 100,
            timeLabel: "Time is over",
            lateFee: lateHours * hourlyPenalty,
            lateTime: `${formatDuration(lateMs)} late`,
        }
    }

    return { progress: 100, timeLabel: "Rental completed" }
}

// 3. Переводит миллисекунды в "2d 5h" или "9h 24m"
function formatDuration(ms: number): string {
    const totalMinutes = Math.max(1, Math.floor(ms / (1000 * 60)))
    const days = Math.floor(totalMinutes / (60 * 24))
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
    const minutes = totalMinutes % 60

    if (days > 0) return `${days}d ${hours}h`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
}