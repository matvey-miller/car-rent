"use client"

import { usePopUp } from "../providers/PopUpProvider"
import Link from "next/link"

interface FooterLinkProps {
    label: string
    href: string
    pageExists: boolean
    external?: boolean
    className?: string
}

export default function FooterLink({
    label,
    href,
    pageExists,
    external = false,
    className,
}: FooterLinkProps) {
    const { showPopUp } = usePopUp()

    if (!pageExists) {
        return (
            <button
                type="button"
                onClick={() => showPopUp("This page is under development")}
                className={className}
            >
                {label}
            </button>
        )
    }

    if (external) {
        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
            >
                {label}
            </a>
        )
    }

    return (
        <Link href={href} className={className}>
            {label}
        </Link>
    )
}