import Link from "next/link"

interface ShowMoreSectionProps {
    href?: string;
    total: number;
    keepScroll?: boolean;
}

export default function ShowMoreSection({ href, total, keepScroll = false }: ShowMoreSectionProps) {
    return (
        <div className="relative flex justify-center items-center w-full h-[44px] my-[16px] md:my-[32px]">
            {href && (
                <Link href={href} scroll={!keepScroll} className="btn bg-primary-500 px-[20px] h-[36px] text-s-10 font-semibold tracking-[-0.02em] text-white md:w-[156px] md:h-[44px] md:text-s-8">
                    Show more car
                </Link>
            )}
            <p className="absolute right-0 text-s-9 font-medium text-secondary-300">{total} {total === 1 ? "Car" : "Cars"}</p>
        </div>
    )
}