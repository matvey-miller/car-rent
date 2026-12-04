import { getServerSession } from "next-auth"
import { authOptions } from "../app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { getUserData } from "./user"
import { getCar } from "./api"
import type { Car } from "../data/cars"

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  const userId = (session as any)?.user?.id

  if (!userId) {
    redirect("/login")
  }

  return {
    userId: String(userId),
    name: session?.user?.name as string,
    avatar: session?.user?.image as string,
  }
}

export async function requireUser() {
  const userData = await getUserData()
  if (!userData) {
    redirect("/login")
  }
  return userData
}

export async function requireCar(carId: string): Promise<Car> {
  const car = await getCar(carId)
  if (!car) {
    throw new Error("Car is not found")
  }
  return car
}