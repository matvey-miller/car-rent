'use server'

import { getServerSession } from "next-auth"
import { authOptions } from "../app/api/auth/[...nextauth]/route"
import { prisma } from "./prisma"

export async function updateFavorites(newFavorites: string[]) {
  const session = await getServerSession(authOptions)
  const userId = (session as any)?.user?.id

  if (!userId) {
    throw new Error("Unauthenticated")
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      favorites: newFavorites,
    },
  })
}