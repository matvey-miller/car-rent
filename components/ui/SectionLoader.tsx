import TopProgressBar from "./TopProgressBar"

// Компактный fallback для Suspense: высота маленькая, поэтому страница не "раздувается"
export default function SectionLoader() {
    return (
        <div className="relative h-[40px]" role="status" aria-label="Loading">
            <TopProgressBar />
        </div>
    )
}