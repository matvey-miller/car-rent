import { NextResponse } from "next/server"
import { jsPDF } from "jspdf"
import QRCode from "qrcode"
import { generateContractSignature, getRental } from "../../../../../lib/api"
import { RentalTransaction } from "../../../../../data/rentals"
import { requireCar } from "../../../../../lib/requires"

const DAY_IN_MS = 1000 * 60 * 60 * 24

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params

    try {
        const rental: RentalTransaction = await getRental(id)
        if (rental.status === "cancelled") {
            return NextResponse.json({ error: "Cannot generate invoice for a cancelled booking" }, { status: 403 })
        }

        const car = await requireCar(rental.carId)
        const doc = new jsPDF()

        const pickUp = formatDateTime(rental.pickUpDate)
        const dropOff = formatDateTime(rental.dropOffDate)
        const createdDate = formatDateTime(rental.createdAt).date
        const rentalDays = Math.max(
            1,
            Math.ceil((new Date(rental.dropOffDate).getTime() - new Date(rental.pickUpDate).getTime()) / DAY_IN_MS)
        )

        const hasPromo = Boolean(rental.promoCode && rental.discountPercent)
        const baseSubtotal = rentalDays * car.pricePerDay
        const promoDiscountAmount = hasPromo
            ? Math.max(0, Math.round((baseSubtotal - rental.totalPrice) * 100) / 100)
            : 0

        const signature = generateContractSignature(rental)
        const origin = process.env.URL_ORIGIN || new URL(request.url).origin
        const verifyUrl = `${origin}/verify/${rental.id}?sig=${signature}`
        const qrImage = await QRCode.toDataURL(verifyUrl, {
            margin: 0,
            color: { dark: "#1A202C", light: "#FFFFFF" },
        })

        // ====================================================================
        // 1. ШАПКА ДОКУМЕНТА
        // ====================================================================
        doc.setFont("helvetica", "bold")
        doc.setFontSize(24)
        doc.setTextColor(53, 99, 233) // #3563E9
        doc.text("MORENT", 20, 24)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(9.5)
        doc.setTextColor(144, 163, 191) // #90A3BF
        doc.text("Rental Agreement & Official Tax Invoice", 20, 30.5)

        doc.setFillColor(220, 252, 231)
        doc.roundedRect(156, 17, 34, 6.5, 1.5, 1.5, "F")
        doc.setFont("helvetica", "bold")
        doc.setFontSize(7.5)
        doc.setTextColor(21, 128, 61)
        doc.text("PAID & VERIFIED", 173, 21.3, { align: "center" })

        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(26, 32, 44) // #1A202C
        doc.text(`Contract #${rental.id}`, 190, 29, { align: "right" })

        doc.setFont("helvetica", "normal")
        doc.setFontSize(8.5)
        doc.setTextColor(144, 163, 191)
        doc.text(`Issued on ${createdDate}`, 190, 34, { align: "right" })

        doc.setDrawColor(224, 233, 244) // #E0E9F4
        doc.setLineWidth(0.4)
        doc.line(20, 40, 190, 40)

        // ====================================================================
        // 2. СВОДКА: КЛИЕНТ, АВТОМОБИЛЬ И ПРАВИЛА
        // ====================================================================
        drawSectionLabel(doc, "BILLED TO", 20, 50)
        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(26, 32, 44)
        doc.text(rental.clientName, 20, 57)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(9)
        doc.setTextColor(89, 103, 128) // #596780
        doc.text(rental.clientPhone, 20, 63)
        doc.text(`${rental.clientAddress}, ${rental.clientCity}`, 20, 68.5, { maxWidth: 55 })

        drawSectionLabel(doc, "VEHICLE", 82, 50)
        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(26, 32, 44)
        doc.text(car.name, 82, 57)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(9)
        doc.setTextColor(89, 103, 128)
        doc.text(`${car.type} • ${car.transmission}`, 82, 63)
        doc.text(`${car.capacity} • ${car.fuelCapacity} Tank`, 82, 68.5)

        drawSectionLabel(doc, "RENTAL POLICY", 142, 50)
        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(26, 32, 44)
        doc.text(`${rentalDays} ${rentalDays === 1 ? "Day" : "Days"} Total`, 142, 57)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(9)
        doc.setTextColor(89, 103, 128)
        doc.text("Fuel: Full to Full", 142, 63)
        doc.text("Limit: 200 km / day", 142, 68.5)

        // ====================================================================
        // 3. МАРШРУТ И ДАТЫ
        // ====================================================================
        doc.setFillColor(246, 247, 249) // #F6F7F9
        doc.roundedRect(20, 80, 170, 36, 3, 3, "F")

        doc.setDrawColor(224, 233, 244)
        doc.line(105, 86, 105, 110)

        doc.setFillColor(53, 99, 233)
        doc.circle(28, 89, 1.8, "F")
        doc.setFont("helvetica", "bold")
        doc.setFontSize(8.5)
        doc.setTextColor(53, 99, 233)
        doc.text("PICK-UP", 32.5, 90)

        doc.setFont("helvetica", "bold")
        doc.setFontSize(13)
        doc.setTextColor(26, 32, 44)
        doc.text(rental.pickUpLocation, 28, 98.5)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(9.5)
        doc.setTextColor(89, 103, 128)
        doc.text(`${pickUp.date} at ${pickUp.time}`, 28, 105.5)

        doc.setFillColor(84, 166, 255) // #54A6FF
        doc.circle(113, 89, 1.8, "F")
        doc.setFont("helvetica", "bold")
        doc.setFontSize(8.5)
        doc.setTextColor(53, 99, 233)
        doc.text(
            rental.originalDropOffDate ? "DROP-OFF (EXTENDED)" : "DROP-OFF",
            117.5,
            90
        )

        doc.setFont("helvetica", "bold")
        doc.setFontSize(13)
        doc.setTextColor(26, 32, 44)
        doc.text(rental.dropOffLocation, 113, 98.5)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(9.5)
        doc.setTextColor(89, 103, 128)
        doc.text(`${dropOff.date} at ${dropOff.time}`, 113, 105.5)

        if (rental.originalDropOffDate) {
            const origDate = formatDateTime(rental.originalDropOffDate).date
            doc.setFontSize(8)
            doc.setTextColor(144, 163, 191)
            doc.text(`Originally until ${origDate}`, 113, 111)
        }

        // ====================================================================
        // 4. ФИНАНСОВАЯ ТАБЛИЦА
        // ====================================================================
        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(26, 32, 44)
        doc.text("Payment Breakdown", 20, 132)

        doc.setDrawColor(224, 233, 244)
        doc.line(20, 137, 190, 137)
        drawSectionLabel(doc, "DESCRIPTION", 20, 143)
        drawSectionLabel(doc, "RATE & DURATION", 145, 143, "right")
        drawSectionLabel(doc, "AMOUNT", 190, 143, "right")
        doc.line(20, 146.5, 190, 146.5)

        let rowY = 155

        drawTableRow(
            doc,
            `Vehicle Rental — ${car.name} (${car.type})`,
            `${rentalDays} ${rentalDays === 1 ? "day" : "days"} × $${car.pricePerDay.toFixed(2)}`,
            `$${(hasPromo ? baseSubtotal : rental.totalPrice).toFixed(2)}`,
            rowY
        )
        rowY += 10.5

        if (hasPromo && promoDiscountAmount > 0) {
            drawTableRow(
                doc,
                `Promo Code Discount (${rental.promoCode})`,
                `-${rental.discountPercent}%`,
                `-$${promoDiscountAmount.toFixed(2)}`,
                rowY,
                [21, 128, 61]
            )
            rowY += 10.5
        }

        drawTableRow(
            doc,
            "Collision Damage Waiver (CDW) & 24/7 Roadside Assistance",
            "Included",
            "$0.00",
            rowY
        )
        rowY += 10.5

        drawTableRow(
            doc,
            "Taxes & Local Station Handover Fees",
            "Included",
            "$0.00",
            rowY
        )

        const totalBoxY = rowY + 9
        doc.setFillColor(246, 247, 249)
        doc.roundedRect(115, totalBoxY, 75, 16, 2.5, 2.5, "F")

        doc.setFont("helvetica", "bold")
        doc.setFontSize(9.5)
        doc.setTextColor(89, 103, 128)
        doc.text("TOTAL PAID", 122, totalBoxY + 9.8)

        doc.setFont("helvetica", "bold")
        doc.setFontSize(14)
        doc.setTextColor(53, 99, 233)
        doc.text(`$${rental.totalPrice.toFixed(2)} USD`, 184, totalBoxY + 10.2, { align: "right" })

        // ====================================================================
        // 5. ВЕРИФИКАЦИЯ (QR-код слева) И ПОДПИСИ СТОРОН (Справа)
        // ====================================================================
        doc.addImage(qrImage, "PNG", 20, 224, 24, 24)

        drawSectionLabel(doc, "DIGITAL VERIFICATION", 49, 229)
        doc.setFont("helvetica", "normal")
        doc.setFontSize(8.5)
        doc.setTextColor(89, 103, 128)
        doc.text("Scan QR code with any camera to verify", 49, 235)
        doc.text("contract validity in the MORENT registry.", 49, 240)

        doc.setFont("helvetica", "bold")
        doc.setFontSize(8)
        doc.setTextColor(144, 163, 191)
        doc.text(`HMAC-SHA256: ${signature}`, 49, 246.5)

        doc.setDrawColor(195, 212, 233) // #C3D4E9
        doc.line(115, 241, 148, 241)
        doc.line(156, 241, 190, 241)

        doc.setFont("helvetica", "bold")
        doc.setFontSize(9)
        doc.setTextColor(53, 99, 233)
        doc.text("MORENT GmbH", 115, 237.5)
        doc.setFont("helvetica", "normal")
        doc.setFontSize(7.5)
        doc.setTextColor(144, 163, 191)
        doc.text("Authorized Digital Stamp", 115, 246)

        doc.setFont("helvetica", "bold")
        doc.setFontSize(9)
        doc.setTextColor(26, 32, 44)
        doc.text(rental.clientName, 156, 237.5, { maxWidth: 34 })
        doc.setFont("helvetica", "normal")
        doc.setFontSize(7.5)
        doc.setTextColor(144, 163, 191)
        doc.text("Renter Signature", 156, 246)

        // ====================================================================
        // 6. НИЖНИЙ КОЛОНТИТУЛ (Условия)
        // ====================================================================
        doc.setDrawColor(224, 233, 244)
        doc.line(20, 262, 190, 262)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(7.5)
        doc.setTextColor(144, 163, 191)
        doc.text(
            "TERMS & CONDITIONS: By presenting this contract, the Renter agrees to return the vehicle on time with the same fuel level (Full to Full). Late returns are subject to an hourly fee. A valid driver's license and passport/ID matching the Renter's name above must be presented at vehicle handover.",
            20,
            268,
            { maxWidth: 170 }
        )

        const pdfBuffer = doc.output("arraybuffer")

        return new NextResponse(pdfBuffer, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `inline; filename="morent-contract-${rental.id}.pdf"`,
            },
        })
    } catch {
        return NextResponse.json({ error: "PDF-file couldn't be created" }, { status: 400 })
    }
}

// --- Вспомогательные функции ---

function drawSectionLabel(
    doc: jsPDF,
    text: string,
    x: number,
    y: number,
    align: "left" | "right" = "left"
) {
    doc.setFont("helvetica", "bold")
    doc.setFontSize(8)
    doc.setTextColor(144, 163, 191) // #90A3BF
    doc.text(text, x, y, { align })
}

function drawTableRow(
    doc: jsPDF,
    desc: string,
    rate: string,
    amount: string,
    y: number,
    amountColor: [number, number, number] = [26, 32, 44]
) {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9.5)
    doc.setTextColor(amountColor[0], amountColor[1], amountColor[2])
    doc.text(desc, 20, y)

    doc.setTextColor(89, 103, 128)
    doc.text(rate, 145, y, { align: "right" })

    doc.setFont("helvetica", "bold")
    doc.setTextColor(amountColor[0], amountColor[1], amountColor[2])
    doc.text(amount, 190, y, { align: "right" })

    doc.setDrawColor(246, 247, 249)
    doc.line(20, y + 3.5, 190, y + 3.5)
}

function formatDateTime(isoString: string): { date: string; time: string } {
    const [datePart, timePart] = isoString.split("T")
    const dateObj = new Date(isoString)

    const date = !isNaN(dateObj.getTime())
        ? dateObj.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
        : datePart

    return {
        date,
        time: timePart ? timePart.slice(0, 5) : "00:00",
    }
}