// .verify-icon даёт круг 80x80, .skeleton даёт пульсацию.
// Радиус задан через CSS-классы, потому что неслоёный .skeleton в globals.css
// перебивает Tailwind-овский rounded-full (он лежит в @layer).
export default function VerifySkeleton() {
    return (
        <section className="verify-card" aria-hidden="true">
            <div className="verify-icon skeleton" />

            <div className="flex w-full flex-col items-center gap-[8px]">
                <div className="skeleton h-[36px] w-[220px]" />
                <div className="skeleton h-[21px] w-full" />
            </div>

            <div className="skeleton h-[18px] w-[120px]" />
        </section>
    )
}