import Link from "next/link"

const columns = [
    { title: "About", links: ["How it works", "Featured", "Partnership", "Bussiness Relation"] },
    { title: "Community", links: ["Events", "Blog", "Podcast", "Invite a friend"] },
    { title: "Socials", links: ["Discord", "Instagram", "Twitter", "Facebook"] },
]

export default function Footer() {
    return (
        <footer className="footer">
            <div className="max-w-[1440px] mx-auto w-full px-[24px] pt-[48px] pb-[24px] md:px-[32px] lg:px-[60px] lg:pt-[80px] lg:pb-[60px]">
                <FooterTop/>
                <div className="hidden md:block h-px w-full bg-[#131313]/[0.16] mt-[40px] lg:mt-[46px]" />
                <FooterBottom/>
            </div>
        </footer>
    )
}



function FooterTop () {
    return (
        <div className="flex flex-col gap-[48px] md:flex-row md:justify-between md:items-start md:gap-[32px] lg:gap-[48px]">

            <div className="flex flex-col gap-[16px] md:w-[230px] lg:w-[292px] shrink-0">
                <div className="h-[32px] md:h-[44px] flex items-center">
                    <Link className="logo" href="/">MORENT</Link>
                </div>
                <p className="max-w-[216px] text-s-10 font-medium leading-[24px] tracking-[-0.02em] text-secondary-300 md:max-w-[292px] md:text-s-8 md:text-[#131313]/60">
                    Our vision is to provide convenience and help increase your sales business.
                </p>
            </div>

            {/* <500px: сетка 2 колонки как в мобильной Figma (About | Socials, Community ниже)
                500px-767px: 3 равные колонки на всю ширину без перевеса влево
                >=768px (md+): справа от MORENT с плавным сжатием отступов */}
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
                            {column.links.map((link) => (
                                <li key={link}>
                                    <Link href="#" className="text-s-8 font-medium leading-[24px] tracking-[-0.02em] text-secondary-300 md:text-[#131313]/60 whitespace-nowrap text-link">
                                        {link}
                                    </Link>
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
        <div className="flex flex-col-reverse gap-[32px] mt-[48px] md:flex-row md:items-center md:justify-between md:mt-[24px] lg:mt-[35px]">
            <p className="footer-bottom-text">©2026 MORENT. All rights reserved</p>
            <div className="flex justify-between md:gap-[60px]">
                <Link href="#" className="footer-bottom-text text-link">Privacy & Policy</Link>
                <Link href="#" className="footer-bottom-text text-link md:w-[144px] text-right">Terms & Condition</Link>
            </div>
        </div>
    )
}