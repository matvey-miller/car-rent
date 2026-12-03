'use client'

import { signOut } from "next-auth/react"
import { LogOut } from "lucide-react"

export default function SignOutButton() {
    return (
        <div className="flex justify-center pt-2 pb-6">
            <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="btn group flex items-center gap-2 h-[48px] px-6 rounded-[10px] border border-[#FF4423]/20 bg-white text-s-8 font-semibold tracking-[-0.02em] text-[#FF4423] hover:bg-[#FF4423]/10 hover:border-[#FF4423]/40 cursor-pointer transition-all duration-200"
            >
                <LogOut className="w-[18px] h-[18px] transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
                Sign out
            </button>
        </div>
    )
}