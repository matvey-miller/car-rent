import Link from "next/link"
import FooterLink from "./FooterLink"

const DEVELOPER_TWITTER_URL = "https://x.com/mlr_dever"

interface FooterLinkItem {
    label: string
    href: string
    pageExists: boolean
    external?: boolean
}

const columns: Array<{ title: string; links: FooterLinkItem[] }> = [
    {
        title: "About",
        links: [
            { label: "How it works", href: "/info?topic=how-it-works", pageExists: false },
            { label: "Featured", href: "/info?topic=featured", pageExists: false },
            { label: "Partnership", href: "/info?topic=partnership", pageExists: false },
            { label: "Business Relation", href: "/info?topic=business-relation", pageExists: false },
        ],
    },
    {
        title: "Community",
        links: [
            { label: "Events", href: "/info?topic=events", pageExists: false },
            { label: "Blog", href: "/info?topic=blog", pageExists: false },
            { label: "Podcast", href: "/info?topic=podcast", pageExists: false },
            { label: "Invite a friend", href: "/info?topic=invite", pageExists: false },
        ],
    },
    {
        title: "Socials",
        links: [
            { label: "Discord", href: "https://discord.com", external: true, pageExists: false },
            { label: "Instagram", href: "https://instagram.com", external: true, pageExists: false },
            { label: "Twitter / X", href: DEVELOPER_TWITTER_URL, external: true, pageExists: true },
            { label: "Facebook", href: "https://facebook.com", external: true, pageExists: false },
        ],
    },
]

const footerLinkClass =
    "text-s-8 font-medium leading-[24px] tracking-[-0.02em] text-secondary-300 md:text-[#131313]/60 whitespace-nowrap text-link cursor-pointer hover:underline underline-offset-4 focus-visible:outline-none focus-visible:text-primary-500 focus-visible:underline"

const footerBottomLinkClass =
    "footer-bottom-text text-link cursor-pointer hover:underline underline-offset-4 focus-visible:outline-none focus-visible:text-primary-500 focus-visible:underline"

export default function Footer() {
    return (
        <footer className="footer">
            <div className="max-w-[1440px] mx-auto w-full px-[24px] pt-[48px] pb-[24px] md:px-[32px] lg:px-[60px] lg:pt-[80px] lg:pb-[60px]">
                <FooterTop />
                <div className="hidden md:block h-px w-full bg-[#131313]/[0.16] mt-[40px] lg:mt-[46px]" />
                <FooterBottom />
            </div>
        </footer>
    )
}

function FooterTop() {
    return (
        <div className="flex flex-col gap-[48px] md:flex-row md:justify-between md:items-start md:gap-[32px] lg:gap-[48px]">
            <div className="flex flex-col gap-[16px] md:w-[230px] lg:w-[292px] shrink-0">
                <div className="h-[32px] md:h-[44px] flex items-center">
                    <Link className="logo" href="/">MLR-MORENT</Link>
                </div>
                <p className="max-w-[216px] text-s-10 font-medium leading-[24px] tracking-[-0.02em] text-secondary-300 md:max-w-[292px] md:text-s-8 md:text-[#131313]/60">
                    Our vision is to provide convenience and help increase your sales business.
                </p>
            </div>

            <div className="grid grid-cols-[1fr_120px] gap-y-[40px] min-[500px]:grid-cols-3 min-[500px]:gap-x-[24px] md:flex md:justify-end md:gap-[28px] lg:gap-[44px] xl:gap-[60px]">
                {columns.map((column) => (
                    <div
                        key={column.title}
                        className={`md:w-[132px] lg:w-[144px] xl:w-[152px] ${
                            column.title === "Community" ? "order-3 min-[500px]:order-none" : ""
                        }`}
                    >
                        <p className="text-s-6 font-semibold leading-[30px] tracking-[-0.02em] text-secondary-500 mb-[20px] md:mb-[28px] lg:mb-[36px]">
                            {column.title}
                        </p>
                        <ul className="flex flex-col gap-[16px] md:gap-[20px] lg:gap-[24px]">
                            {column.links.map((item) => (
                                <li key={item.label}>
                                    <FooterLink
                                        label={item.label}
                                        href={item.href}
                                        pageExists={item.pageExists}
                                        external={item.external}
                                        className={footerLinkClass}
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    )
}

function FooterBottom() {
    return (
        <div className="flex flex-col-reverse gap-[24px] mt-[48px] md:flex-row md:items-center md:justify-between md:mt-[24px] lg:mt-[35px]">
            <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[8px]">
                <p className="footer-bottom-text">©2026 MORENT. All rights reserved</p>
                <a
                    href={DEVELOPER_TWITTER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-s-10 md:text-s-9 font-medium text-secondary-300 text-link cursor-pointer hover:underline underline-offset-4 focus-visible:outline-none focus-visible:text-primary-500 focus-visible:underline"
                >
                    Built by Developer (X)
                </a>
            </div>
            <div className="flex justify-between md:gap-[60px]">
                <FooterLink
                    label="Privacy & Policy"
                    href="/info?topic=privacy-policy"
                    pageExists={false}
                    className={footerBottomLinkClass}
                />
                <FooterLink
                    label="Terms & Condition"
                    href="/info?topic=terms"
                    pageExists={false}
                    className={`${footerBottomLinkClass} md:w-[144px] text-right`}
                />
            </div>
        </div>
    )
}