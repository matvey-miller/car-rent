import { PrismaClient } from "@prisma/client"
import fs from "fs"
import path from "path"

const prisma = new PrismaClient()

async function main() {
  const dbPath = path.join(process.cwd(), "db.json")
  if (!fs.existsSync(dbPath)) {
    throw new Error("Файл db.json не найден в корне проекта!")
  }

  const raw = fs.readFileSync(dbPath, "utf-8")
  const data = JSON.parse(raw)

  console.log("1. Очистка базы...")
  await prisma.rental.deleteMany()
  await prisma.review.deleteMany()
  await prisma.car.deleteMany()
  await prisma.user.deleteMany()

  console.log("2. Перенос машин...")
  for (const car of data.cars || []) {
    await prisma.car.create({
      data: {
        id: String(car.id),
        name: car.name,
        type: car.type,
        category: car.category || "recommended",
        description: car.description || "",
        image: car.image,
        imageWidth: Number(car.imageWidth) || 200,
        imageHeight: Number(car.imageHeight) || 100,
        gallery: car.gallery || [],
        fuelCapacity: car.fuelCapacity || "70L",
        transmission: car.transmission || "Manual",
        capacity: car.capacity || "4 People",
        pricePerDay: Number(car.pricePerDay),
        oldPricePerDay: car.oldPricePerDay ? Number(car.oldPricePerDay) : null,
      },
    })
  }

  console.log("3. Перенос пользователей...")
  for (const u of data.users || []) {
    await prisma.user.create({
      data: {
        id: String(u.id),
        email: u.email,
        name: u.name || "",
        phone: u.phone || "",
        address: u.address || "",
        image: u.image || null,
        favorites: u.favorites || [],
        recentCars: u.recentCars || [],
      },
    })
  }

  console.log("4. Перенос отзывов...")
  for (const r of data.reviews || []) {
    await prisma.review.create({
      data: {
        carId: String(r.carId),
        userName: r.user?.name || "Verified Customer",
        userAvatar: r.user?.avatar || "/users/default.svg",
        userRole: r.user?.role || "Verified Customer",
        rating: Number(r.rating) || 5,
        comment: r.comment || "",
        date: r.date || new Date().toISOString().slice(0, 10),
      },
    })
  }

  console.log("5. Перенос аренд...")
  for (const rent of data.rentals || []) {
    await prisma.rental.create({
      data: {
        id: String(rent.id),
        userId: String(rent.userId),
        carId: String(rent.carId),
        paymentIntentId: rent.paymentIntentId || "legacy_payment",
        totalPrice: Number(rent.totalPrice) || 0,
        status: rent.status || "succeeded",
        clientName: rent.clientName || "",
        clientPhone: rent.clientPhone || "",
        clientAddress: rent.clientAddress || "",
        clientCity: rent.clientCity || "",
        pickUpLocation: rent.pickUpLocation || "",
        pickUpDate: rent.pickUpDate || "",
        dropOffLocation: rent.dropOffLocation || "",
        dropOffDate: rent.dropOffDate || "",
        originalDropOffDate: rent.originalDropOffDate || null,
        extensionPaymentIntentId: rent.extensionPaymentIntentId || null,
      },
    })
  }

  console.log("\n✅ Все данные успешно перенесены в PostgreSQL (Neon)!")
}

main()
  .catch((e) => {
    console.error("Ошибка при переносе:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })