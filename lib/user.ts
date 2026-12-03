'use server'

import { getServerSession } from "next-auth"
import { authOptions } from "../app/api/auth/[...nextauth]/route"
import { revalidatePath } from "next/cache"
import { connection } from "next/server"
import { prisma } from "./prisma"

interface FullUserData {
  id: string
  name: string
  email: string
  phone: string
  address: string
  favorites: string[]
  recentCars: string[]
  image: string | null
}

export interface UpdateUserDTO {
  name: string
  phone?: string
  address?: string
}

export async function getUserData(): Promise<FullUserData | null> {
  await connection()
  const session = await getServerSession(authOptions)
  const email = session?.user?.email

  if (!email) return null

  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) return null

  return {
    id: user.id,
    name: user.name || "",
    email: user.email,
    phone: user.phone || "",
    address: user.address || "",
    favorites: user.favorites || [],
    recentCars: user.recentCars || [],
    image: user.image,
  }
}

export async function updateUserData(data: UpdateUserDTO): Promise<void> {
  const session = await getServerSession(authOptions)
  const userId = (session as any)?.user?.id

  if (!userId) {
    throw new Error("Unauthenticated")
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        phone: data.phone,
        address: data.address,
      },
    })
    revalidatePath("/profile")
  } catch {
    throw new Error("HTTP 500")
  }
}