import CarCardSkeleton from "./CarCardSkeleton"

interface CarCardsGridSkeletonProps {
    count: number;
    columns?: 3 | 4;
    className?: string
}

export default function CarCardsGridSkeleton({
  count,
  columns = 3,
  className
}: CarCardsGridSkeletonProps) {
  const gridClass = columns === 4 ? "car-cards-container-wide" : ""

  return (
    <div className={`car-cards-container ${gridClass} ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <CarCardSkeleton key={i} />
      ))}
    </div>
  )
}