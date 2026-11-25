'use server'

import { getServerSession } from "next-auth"
import { authOptions } from "../app/api/auth/[...nextauth]/route";
import type { NewReview } from "../data/reviews"
import { fetchOk, API_URL } from "./utils"
import { getUserData } from "./user"
import { getCarsByIds, getCar } from "./api";
import type { Car } from "../data/cars"
import { redirect } from "next/navigation";
import Stripe from "stripe";
import { paymentFormSchema, PaymentFormValues } from "./validations/payment";
import { RentalTransaction, NewRentalTransaction, Rental } from "../data/rentals";
import type { BookingDetails, BookingStatus } from "../data/booking";
import { revalidatePath } from "next/cache";


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

// ============================================================================
// Вспомогательные функции (Хелперы для проверок)
// ============================================================================

async function requireAuth() {
    const session = await getServerSession(authOptions);
    const userId = (session as any)?.user?.id;

    if (!userId) {
        redirect("/login");
    }

    return { 
        userId, 
        name: session?.user?.name as string, 
        avatar: session?.user?.image as string 
    };
}

async function requireUser() {
    const userData = await getUserData();
    if (!userData) {
        redirect("/login");
    }
    return userData;
}

async function requireCar(carId: string) {
    const car = await getCar(carId);
    if (!car) {
        throw new Error("Car is not found");
    }
    return car;
}

// ============================================================================
// Основные Actions
// ============================================================================

export async function postReview(carId: string, rating: number, comment: string): Promise<void> {
    const { name, avatar } = await requireAuth();

    const review: NewReview = {
        carId,
        user: { name, avatar, role: "Verified Customer" },
        rating,
        comment,
        date: new Date().toISOString().slice(0, 10),
    }

    await fetchOk(`${API_URL}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(review),
    })
}

export async function saveRecentCar(carId: string): Promise<void> {
    // Здесь мы не используем requireUser, чтобы гостей не редиректило на логин
    const userData = await getUserData()
    if (!userData) return

    const currentRecent: string[] = userData.recentCars
    const newRecent = [carId, ...currentRecent.filter((id) => id !== carId)].slice(0, 10)
    
    await fetchOk(`${API_URL}/users/${userData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recentCars: newRecent }),
    })
}

export async function getFavoriteCars(count?: number): Promise<Car[]> {
    const userData = await requireUser();
    
    const ids = userData.favorites || [];
    const favoritesIds = count ? ids.slice(0, count) : ids;
    
    const favorites = await getCarsByIds(favoritesIds);
    return favorites || [];
}

export async function getRecentCars(count?: number): Promise<Car[]> {
    const userData = await requireUser();
    
    const ids = userData.recentCars || [];
    const recentIds = count ? ids.slice(0, count) : ids;
    
    return await getCarsByIds(recentIds);
}

export interface RentCarDTO {
    carId: string;
    paymentIntentId: string;
    formData: PaymentFormValues;
}

export async function rentCar(payInfo: RentCarDTO) {
    const { userId } = await requireAuth();
    const car = await requireCar(payInfo.carId);

    const intentId = payInfo.paymentIntentId;
    const pickUpDate = `${payInfo.formData.pickUpDate}T${payInfo.formData.pickUpTime}`;
    const dropOffDate = `${payInfo.formData.dropOffDate}T${payInfo.formData.dropOffTime}`;

    const currentPaymentIntent = await stripe.paymentIntents.retrieve(intentId);
    
    if (
        currentPaymentIntent.status !== 'succeeded' ||
        currentPaymentIntent.metadata.carId !== car.id ||
        currentPaymentIntent.metadata.pickUpDate !== pickUpDate ||
        currentPaymentIntent.metadata.dropOffDate !== dropOffDate
    ) {
        throw new Error("Payment was declined");
    }

    const amountInCents: number = car.pricePerDay * 100;
    if (currentPaymentIntent.amount !== amountInCents) {
        throw new Error("Payment was declined");
    }

    // Валидация Zod отсечет все лишнее
    const validatedData = paymentFormSchema.parse(payInfo.formData);

    const rentObject: NewRentalTransaction = {
        userId,
        carId: car.id,
        paymentIntentId: intentId,
        totalPrice: car.pricePerDay,
        status: "succeeded",
        createdAt: new Date().toISOString(),
        
        clientName: validatedData.name,
        clientPhone: validatedData.phone,
        clientAddress: validatedData.address,
        clientCity: validatedData.city,
        
        pickUpLocation: validatedData.pickUpLocation,
        pickUpDate, 
        dropOffLocation: validatedData.dropOffLocation,
        dropOffDate,
    };

    await fetchOk(`${API_URL}/rentals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rentObject),
    })
}   

interface DateValidationObject {
    carId: string,
    currentPUD: string,
    currentDOD: string,
}

export async function createPaymentIntent(dateValidationObject: DateValidationObject) {
    const car = await requireCar(dateValidationObject.carId);

    // Проверка занятости дат
    await validateDates(dateValidationObject);

    const amountInCents = car.pricePerDay * 100;

    const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: "usd",
        metadata: {
            carId: car.id,
            pickUpDate: dateValidationObject.currentPUD,
            dropOffDate: dateValidationObject.currentDOD,
        }
    });

    return paymentIntent.client_secret;
}

export async function validateDates({ carId, currentPUD, currentDOD }: DateValidationObject) {
    const res = await fetchOk(`${API_URL}/rentals?carId=${carId}`)
    const allRentals: NewRentalTransaction[] = await res.json()

    const reqStart = new Date(currentPUD).getTime();
    const reqEnd = new Date(currentDOD).getTime();
    const now = Date.now(); 

    if (reqStart < now) {
        throw new Error("Pick-up date cannot be in the past");
    }

    if (reqEnd <= reqStart) {
        throw new Error("Drop-off date must be after pick-up date");
    }

    for (const rental of allRentals) {
        const bookedStart = new Date(rental.pickUpDate).getTime();
        const bookedEnd = new Date(rental.dropOffDate).getTime();
        
        if (bookedStart <= reqEnd && bookedEnd >= reqStart) {
            throw new Error("This car is already booked in this time");
        }
    }
}




export async function getRentals() {
    const user = await requireAuth();

    const res = await fetchOk(`${API_URL}/rentals?userId=${user.userId}`, { cache: "no-store" });
    const rentals: RentalTransaction[] = await res.json();

    // Если список пустой, просто возвращаем пустой массив
    if (!rentals || rentals.length === 0) {
        return [];
    }

    // Сортируем: ближайшие даты начала аренды (pickUpDate) будут первыми в списке
    const sortedRentals = rentals.sort((a, b) => {
        const timeA = new Date(a.pickUpDate).getTime();
        const timeB = new Date(b.pickUpDate).getTime();
        
        return timeA - timeB; 
    });

    return sortedRentals;
}

export async function getFormattedRentals(): Promise<Rental[]> {
    const rawRentals = await getRentals(); // твоя функция из базы
    
    // Получаем все нужные машины (чтобы достать картинки и названия)
    const carIds = rawRentals.map(r => r.carId);
    const cars = await getCarsByIds(carIds); 

    return rawRentals.map(rental => {
        const car = cars.find(c => c.id === rental.carId)!;
        
        // Тут логика расчета статуса (upcoming, active, overdue, completed) 
        // на основе rental.pickUpDate, rental.dropOffDate и Date.now()
        const status = determineStatus(rental.pickUpDate, rental.dropOffDate); 
        const statusNote = generateStatusNote(status, rental.pickUpDate, rental.dropOffDate);
        
        // Форматируем '2026-11-24T19:00' в '24 Nov'
        const startDate = formatDate(rental.pickUpDate); 
        const endDate = formatDate(rental.dropOffDate);

        // Возвращаем твой красивый UI-интерфейс
        return {
            id: rental.id,
            carId: rental.carId, // ID контракта для ссылки
            carName: car.name,
            carType: car.type,
            carImage: car.image,
            status: status,
            statusNote: statusNote, 
            startDate,
            endDate,
        };
    });
}

// 1. Форматирует '2026-11-24T19:00' в '24 Nov'
function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// 2. Вычисляет статус аренды на основе текущего времени
function determineStatus(pickUp: string, dropOff: string): "upcoming" | "active" | "completed" {
    const now = Date.now();
    const start = new Date(pickUp).getTime();
    const end = new Date(dropOff).getTime();

    if (now < start) return "upcoming";
    if (now >= start && now <= end) return "active";
    return "completed"; // Если время вышло
}

// 3. Генерирует подпись "Starts 24 Nov" или "Until 30 Nov"
function generateStatusNote(status: string, pickUp: string, dropOff: string): string {
    const now = Date.now();
    const start = new Date(pickUp).getTime();
    const end = new Date(dropOff).getTime();

    // 1. Предстоящая аренда
    if (status === "upcoming") {
        const diffMs = start - now;
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) return "Starts today";
        if (diffDays === 1) return "Starts tomorrow";
        
        // Меньше месяца — точное количество дней
        if (diffDays < 30) return `Starts in ${diffDays} days`;

        // Больше месяца — считаем месяцы (округляем в меньшую сторону)
        const months = Math.floor(diffDays / 30);
        return `Starts in ${months} ${months === 1 ? "month" : "months"}`;
    }

    // 2. Активная аренда (показываем, сколько осталось до конца)
    if (status === "active") {
        const diffMs = end - now;
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) return "Ends today";
        if (diffDays === 1) return "Ends tomorrow";
        if (diffDays < 30) return `Ends in ${diffDays} days`;

        const months = Math.floor(diffDays / 30);
        return `Ends in ${months} ${months === 1 ? "month" : "months"}`;
    }

    // 3. Завершенная аренда
    if (status === "completed") {
        return "Rental completed";
    }

    return "";
}

export async function getBookingById(rentalId: string): Promise<BookingDetails | null> {
    const user = await requireAuth();

    const res = await fetch(`${API_URL}/rentals/${rentalId}`, { cache: "no-store" });
    if (!res.ok) return null;

    const rental: RentalTransaction = await res.json();

    // Защита: проверяем, что бронь принадлежит текущему пользователю
    if (String(rental.userId) !== String(user.userId)) {
        return null;
    }

    const car = await getCar(rental.carId);
    if (!car) return null;

    const status: BookingStatus = rental.status === "cancelled"
        ? "cancelled"
        : determineStatus(rental.pickUpDate, rental.dropOffDate);

    return {
        id: String(rental.id),
        carId: car.id,
        status,
        carName: car.name,
        carType: car.type,
        carImage: `/${car.image.replace(/^\//, "")}`,
        pricePerDay: car.pricePerDay,
        pickUpISO: rental.pickUpDate,
        dropOffISO: rental.dropOffDate,
        pickUp: formatBookingPoint(rental.pickUpLocation, rental.pickUpDate),
        dropOff: formatBookingPoint(rental.dropOffLocation, rental.dropOffDate),
        fuelPolicy: "Full to Full",
        mileageLimit: "200 km / day",
        pin: generatePinFromId(String(rental.id)),
    };
}

function formatBookingPoint(location: string, isoDate: string) {
    const [datePart, timePart] = isoDate.split("T");
    const dateObj = new Date(isoDate);

    const formattedDate = !isNaN(dateObj.getTime())
        ? dateObj.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
        : datePart;

    return {
        location,
        date: formattedDate,
        time: timePart ? timePart.slice(0, 5) : "00:00",
    };
}

// Генерирует постоянный 4-значный PIN на основе ID брони и paymentIntent
function generatePinFromId(seed: string): string {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = (hash * 31 + seed.charCodeAt(i)) % 9000;
    }
    return String(1000 + Math.abs(hash));
}


export async function cancelBooking(rentalId: string) {
    const { userId } = await requireAuth();

    const res = await fetchOk(`${API_URL}/rentals/${rentalId}`, { cache: "no-store" });
    const rental: RentalTransaction = await res.json();

    if (String(rental.userId) !== String(userId)) {
        throw new Error("Cancellation was declined");
    }

    const now = Date.now();
    const pickUpTime = new Date(rental.pickUpDate).getTime();

    if (now >= pickUpTime) {
        throw new Error("Cannot cancel a booking that has already started");
    }

    await stripe.refunds.create({
        payment_intent: rental.paymentIntentId,
    });

    await deleteRental(rentalId);
    revalidatePath("/profile");
}

async function deleteRental(rentalId: string){

    await fetchOk(`${API_URL}/rentals/${rentalId}`, {
        method: "DELETE",
    })


}