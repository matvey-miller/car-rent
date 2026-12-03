import Link from "next/link"

interface CarCategorySectionProps {
    title: string;
    className?: string;
    action?: {
        buttonLabel: string;
        href: string;
    }
}

export default function CarCategorySection({ title, className, action }: CarCategorySectionProps) {
    return (
        <div className={`cars-category-container ${className || ''}`}>
            <h2 className="text-s-9 text-secondary-300 md:text-s-8">{title}</h2>
            {action && (
                <Link href={action.href} className="text-s-10 text-primary-500 md:text-s-8">{action.buttonLabel}</Link>
            )}
        </div>
    )
}