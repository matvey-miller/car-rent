import Image from "next/image"
import type { Review } from "../../data/reviews"
import Stars from "../ui/Stars"

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
})

export default function ReviewItem({ review }: { review: Review }) {
    const parsedDate = new Date(review.date)
    const formattedDate = !isNaN(parsedDate.getTime())
        ? dateFormatter.format(parsedDate)
        : review.date

    return (
        <article className="flex flex-col gap-3 md:gap-4 pb-6 border-b border-secondary-100/70 last:border-b-0 last:pb-0">
            {/* Шапка отзыва: Автор слева, Дата и рейтинг справа */}
            <div className="flex justify-between items-start gap-3 sm:gap-4">
                <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
                    <Image
                        src={review.user.avatar}
                        alt={review.user.name}
                        width={56}
                        height={56}
                        className="w-11 h-11 md:w-14 md:h-14 rounded-full object-cover shrink-0"
                    />

                    <div className="flex flex-col gap-0.5 md:gap-1 min-w-0">
                        <h3 className="text-s-8 md:text-s-6 font-bold leading-[22px] md:leading-[25px] tracking-[-0.02em] text-secondary-500 truncate">
                            {review.user.name}
                        </h3>
                        <span className="text-s-10 md:text-s-9 font-medium leading-[18px] md:leading-[21px] tracking-[-0.02em] text-secondary-300 truncate">
                            {review.user.role}
                        </span>
                    </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 md:gap-2 shrink-0">
                    <time 
                        dateTime={review.date} 
                        className="text-s-10 md:text-s-9 font-medium leading-[18px] md:leading-[21px] tracking-[-0.02em] text-secondary-300 whitespace-nowrap"
                    >
                        {formattedDate}
                    </time>
                    <Stars rating={review.rating} />
                </div>
            </div>

            {/* Текст отзыва со сдвигом под имя автора и визуальной подложкой */}
            <div className="ml-[56px] md:ml-[72px] rounded-[10px] rounded-tl-[2px] bg-bg-color px-[16px] py-[12px] md:px-[20px] md:py-[14px]">
                <p className="text-s-9 leading-[22px] md:leading-[28px] tracking-[-0.02em] text-secondary-400 break-words">
                    {review.comment}
                </p>
            </div>
        </article>
    )
}