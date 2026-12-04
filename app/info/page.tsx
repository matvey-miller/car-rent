import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import SectionLoader from "../../components/ui/SectionLoader"

interface InfoTopicEntry {
    title: string
    section: string
    summary: string
}

// Строгий серверный белый список допустимых тем (защита от Content Spoofing и XSS)
const INFO_TOPICS: Record<string, InfoTopicEntry> = {
    "how-it-works": {
        title: "How It Works",
        section: "About",
        summary: "Learn how to browse vehicles, schedule pick-up and drop-off dates, pay securely with Stripe, and verify your digital rental contract.",
    },
    "featured": {
        title: "Featured Vehicles",
        section: "About",
        summary: "Explore our curated selection of top-rated sports cars, luxury sedans, and family SUVs available across major German cities.",
    },
    "partnership": {
        title: "Partnership",
        section: "About",
        summary: "Information about fleet partnerships, corporate mobility programs, and local handover station collaborations with MORENT.",
    },
    "business-relation": {
        title: "Business Relation",
        section: "About",
        summary: "Dedicated corporate rental accounts, transparent invoicing, and tailored support for business clients.",
    },
    "events": {
        title: "Events",
        section: "Community",
        summary: "Upcoming MORENT community meetups, automotive showcases, and driving experiences.",
    },
    "blog": {
        title: "Blog",
        section: "Community",
        summary: "Road trip guides, vehicle reviews, and mobility insights from the MORENT editorial team.",
    },
    "podcast": {
        title: "Podcast",
        section: "Community",
        summary: "Conversations with automotive engineers, travel enthusiasts, and mobility innovators.",
    },
    "invite": {
        title: "Invite a Friend",
        section: "Community",
        summary: "Share MORENT with friends and earn exclusive rental discounts and referral perks.",
    },
    "privacy-policy": {
        title: "Privacy & Policy",
        section: "Legal",
        summary: "Details on how MORENT collects, stores, and protects your personal and payment information in compliance with applicable data protection laws.",
    },
    "terms": {
        title: "Terms & Conditions",
        section: "Legal",
        summary: "Official rental terms, fuel and mileage policies, cancellation windows, relocation buffers, and customer responsibilities.",
    },
}

function getAllowedTopic(rawTopic?: string): InfoTopicEntry | null {
    if (!rawTopic || typeof rawTopic !== "string") return null
    if (!Object.prototype.hasOwnProperty.call(INFO_TOPICS, rawTopic)) return null
    return INFO_TOPICS[rawTopic]
}

interface InfoPageProps {
    searchParams: Promise<{ topic?: string }>
}

export async function generateMetadata({ searchParams }: InfoPageProps): Promise<Metadata> {
    const { topic } = await searchParams
    const entry = getAllowedTopic(topic)
    if (!entry) {
        return { title: "Not found" }
    }
    return {
        title: entry.title,
        description: entry.summary,
    }
}

export default function InfoPage({ searchParams }: InfoPageProps) {
    return (
        <div className="page-container py-[40px] md:py-[64px] flex justify-center">
            <Suspense fallback={<div className="w-full max-w-[720px]"><SectionLoader /></div>}>
                <InfoContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}

async function InfoContent({ searchParams }: InfoPageProps) {
    const { topic } = await searchParams
    const entry = getAllowedTopic(topic)

    if (!entry) {
        notFound()
    }

    return (
        <article className="w-full max-w-[720px] rounded-[10px] bg-white p-[24px] md:p-[40px] flex flex-col gap-[24px] fade-in">
            <div className="flex flex-col gap-[12px]">
                <span className="inline-flex w-fit items-center rounded-[4px] bg-primary-100 px-[12px] py-[4px] text-s-10 font-bold tracking-[-0.02em] text-primary-500">
                    {entry.section}
                </span>
                <h1 className="text-s-5 md:text-s-4 font-bold leading-[130%] tracking-[-0.03em] text-secondary-500">
                    {entry.title}
                </h1>
            </div>

            <div className="h-px w-full bg-secondary-100" />

            <div className="flex flex-col gap-[16px] text-s-9 md:text-s-8 font-medium leading-[170%] tracking-[-0.02em] text-secondary-400">
                <p>
                    Here will be the official {entry.title} page of MORENT.
                </p>
                <p className="text-secondary-300">
                    {entry.summary}
                </p>
            </div>

            <div className="flex flex-wrap gap-[12px] pt-[8px]">
                <Link
                    href="/"
                    className="btn bg-primary-500 h-[44px] px-[24px] text-s-8 font-semibold tracking-[-0.02em] text-white"
                >
                    Back to Home
                </Link>
                <Link
                    href="/category"
                    className="btn h-[44px] px-[24px] border border-secondary-200 text-s-8 font-semibold tracking-[-0.02em] text-secondary-400"
                >
                    Browse Cars
                </Link>
            </div>
        </article>
    )
}
