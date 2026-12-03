// Плавный, но быстрый скролл: фиксированные 350ms вне зависимости от расстояния
// (нативный behavior: "smooth" сам выбирает длительность, и на длинных расстояниях он медленный)
export function scrollToElement(el: HTMLElement, duration = 350, offset = 120) {
    const start = window.scrollY
    const target = el.getBoundingClientRect().top + start - offset
    const delta = target - start

    if (Math.abs(delta) < 2) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo(0, target)
        return
    }

    const startTime = performance.now()

    function step(now: number) {
        const progress = Math.min(1, (now - startTime) / duration)
        const eased = 1 - Math.pow(1 - progress, 3) // easeOutCubic
        window.scrollTo(0, start + delta * eased)
        if (progress < 1) requestAnimationFrame(step)
    }

    requestAnimationFrame(step)
}