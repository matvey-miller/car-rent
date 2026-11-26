import { NextResponse } from "next/server"
import { jsPDF } from "jspdf"
import { generatePinFromId, generateContractSignature, getRental, requireCar } from "../../../../../lib/api"
import QRCode from "qrcode" 
import { RentalTransaction } from "../../../../../data/rentals"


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
        const pin = generatePinFromId(String(rental.id))

        const signature = generateContractSignature(rental)
        const origin = process.env.URL_LOCAL

        const verifyUrl = `${origin}/verify/${rental.id}?sig=${signature}`
        const qrImage = await QRCode.toDataURL(verifyUrl, { margin: 1 })

        // ====================================================================
        // 1. ШАПКА ДОКУМЕНТА (Логотип, Номер контракта и бейдж PAID)
        // ====================================================================
        doc.setFont("helvetica", "bold")
        doc.setFontSize(26)
        doc.setTextColor(53, 99, 233) // #3563E9 (Primary Blue)
        doc.text("MORENT", 20, 24)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(10)
        doc.setTextColor(144, 163, 191) // #90A3BF
        doc.text("Official Car Rental Agreement & Tax Invoice", 20, 31)

        // Правая часть шапки: номер контракта и дата
        doc.setFont("helvetica", "bold")
        doc.setFontSize(13)
        doc.setTextColor(26, 32, 44) // #1A202C
        doc.text(`CONTRACT #${rental.id}`, 190, 20, { align: "right" })

        doc.setFont("helvetica", "normal")
        doc.setFontSize(9)
        doc.setTextColor(144, 163, 191)
        doc.text(`Issued: ${createdDate}`, 190, 26, { align: "right" })

        // Зеленый бейдж статуса "PAID & CONFIRMED"
        doc.setFillColor(220, 252, 231) // Светло-зеленый фон
        doc.roundedRect(152, 29, 38, 7, 2, 2, "F")
        doc.setFont("helvetica", "bold")
        doc.setFontSize(8)
        doc.setTextColor(21, 128, 61) // Темно-зеленый текст
        doc.text("PAID & CONFIRMED", 171, 33.8, { align: "center" })

        // Разделительная линия
        doc.setDrawColor(224, 233, 244) // #E0E9F4
        doc.setLineWidth(0.5)
        doc.line(20, 41, 190, 41)

        // ====================================================================
        // 2. ДВЕ КАРТОЧКИ: ДАННЫЕ КЛИЕНТА (Слева) И МАШИНЫ (Справа)
        // ====================================================================
        // Левая плашка — Renter Info
        doc.setFillColor(246, 247, 249) // #F6F7F9
        doc.roundedRect(20, 48, 81, 46, 3, 3, "F")

        doc.setFont("helvetica", "bold")
        doc.setFontSize(9)
        doc.setTextColor(53, 99, 233)
        doc.text("RENTER INFORMATION", 26, 56)

        drawLabelValue(doc, "Full Name:", rental.clientName, 26, 64)
        drawLabelValue(doc, "Phone:", rental.clientPhone, 26, 73)
        drawLabelValue(doc, "Address:", `${rental.clientAddress}, ${rental.clientCity}`, 26, 82)

        // Правая плашка — Vehicle Info
        doc.setFillColor(246, 247, 249)
        doc.roundedRect(109, 48, 81, 46, 3, 3, "F")

        doc.setFont("helvetica", "bold")
        doc.setFontSize(9)
        doc.setTextColor(53, 99, 233)
        doc.text("VEHICLE SPECIFICATIONS", 115, 56)

        drawLabelValue(doc, "Model:", `${car.name} (${car.type})`, 115, 64)
        drawLabelValue(doc, "Specs:", `${car.transmission} | ${car.capacity} | ${car.fuelCapacity}`, 115, 73)
        drawLabelValue(doc, "Policy:", "Full to Full | 200 km / day", 115, 82)

        // ====================================================================
        // 3. МАРШРУТ И ВРЕМЯ АРЕНДЫ (Pick-Up & Drop-Off)
        // ====================================================================
        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(26, 32, 44)
        doc.text("Rental Schedule & Handover Locations", 20, 106)

        // Рамка маршрута
        doc.setDrawColor(224, 233, 244)
        doc.roundedRect(20, 111, 170, 32, 3, 3, "S")
        doc.line(105, 115, 105, 139) // Вертикальный разделитель по центру

        // Pick-Up (Левая половина)
        doc.setFillColor(53, 99, 233)
        doc.circle(28, 119, 2, "F")
        doc.setFont("helvetica", "bold")
        doc.setFontSize(10)
        doc.setTextColor(26, 32, 44)
        doc.text("PICK - UP", 33, 120.2)

        drawInlineField(doc, "Location:", rental.pickUpLocation, 26, 128)
        drawInlineField(doc, "Date & Time:", `${pickUp.date} at ${pickUp.time}`, 26, 135)

        // Drop-Off (Правая половина)
        doc.setFillColor(84, 166, 255) // #54A6FF
        doc.circle(113, 119, 2, "F")
        doc.setFont("helvetica", "bold")
        doc.setFontSize(10)
        doc.setTextColor(26, 32, 44)
        doc.text("DROP - OFF", 118, 120.2)

        drawInlineField(doc, "Location:", rental.dropOffLocation, 111, 128)
        drawInlineField(doc, "Date & Time:", `${dropOff.date} at ${dropOff.time}`, 111, 135)

        // ====================================================================
        // 4. БЛОК ПОЛУЧЕНИЯ КЛЮЧЕЙ (PIN-код)
        // ====================================================================
        doc.setFillColor(214, 228, 253) // #D6E4FD (Primary 100)
        doc.roundedRect(20, 150, 170, 22, 3, 3, "F")

        doc.setFont("helvetica", "bold")
        doc.setFontSize(10)
        doc.setTextColor(16, 37, 135) // #102587
        doc.text("KEY PICK-UP ACCESS PIN:", 26, 159)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(9)
        doc.setTextColor(89, 103, 128)
        doc.text("Present this contract and enter the PIN at the MORENT key terminal.", 26, 166)

        // Большой PIN справа
        doc.setFont("helvetica", "bold")
        doc.setFontSize(18)
        doc.setTextColor(53, 99, 233)
        doc.text(pin.split("").join(" "), 183, 163.5, { align: "right" })

        // ====================================================================
        // 5. ФИНАНСОВАЯ ТАБЛИЦА (Payment Breakdown)
        // ====================================================================
        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(26, 32, 44)
        doc.text("Payment Summary", 20, 185)

        // Шапка таблицы
        doc.setFillColor(246, 247, 249)
        doc.rect(20, 190, 170, 9, "F")
        doc.setFont("helvetica", "bold")
        doc.setFontSize(9)
        doc.setTextColor(144, 163, 191)
        doc.text("DESCRIPTION", 25, 196)
        doc.text("DAILY RATE", 130, 196, { align: "right" })
        doc.text("AMOUNT", 185, 196, { align: "right" })

        // Строка 1: Аренда авто
        drawTableRow(
            doc,
            `Vehicle Rental - ${car.name} (${car.type})`,
            `$${car.pricePerDay.toFixed(2)} / day`,
            `$${rental.totalPrice.toFixed(2)}`,
            207
        )

        // Строка 2: Страховка
        drawTableRow(doc, "Basic Collision Damage Waiver & Roadside Assistance", "Included", "$0.00", 216)

        // Строка 3: Налоги
        drawTableRow(doc, "Taxes & Local Station Fees", "Included", "$0.00", 225)

        // Итоговая черта
        doc.setDrawColor(224, 233, 244)
        doc.line(20, 231, 190, 231)
        // doc.line(20, 246, 190, 246)

        // TOTAL PAID
        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(26, 32, 44)
        doc.text("TOTAL PAID", 130, 240, { align: "right" })

        doc.setFontSize(15)
        doc.setTextColor(53, 99, 233)
        doc.text(`$${rental.totalPrice.toFixed(2)} USD`, 185, 240.5, { align: "right" })

        // Crypto-Signature
        doc.setFont("helvetica", "normal")
        doc.setFontSize(8.5)
        doc.setTextColor(144, 163, 191)
        doc.text(`Digital Signature: ${signature}`, 20, 240)

        // ====================================================================
        // 6. УСЛОВИЯ КОНТРАКТА И ПОДПИСИ ВНИЗУ ЛИСТА
        // ====================================================================
        doc.setDrawColor(224, 233, 244)
        doc.line(20, 280, 190, 280)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(8)
        doc.setTextColor(144, 163, 191)
        doc.text(
            "TERMS & CONDITIONS: By presenting this voucher, the Renter agrees to return the vehicle on time with the same fuel level (Full to Full). Late returns are subject to an hourly penalty fee. A valid driver's license and passport/ID matching the Renter's name above must be presented at pick-up.",
            20,
            286,
            { maxWidth: 170 }
        )

        // Линии для подписей
        doc.setDrawColor(195, 212, 233)
        doc.line(20, 260, 85, 260)
        doc.line(125, 260, 190, 260)

        // Электронный штамп MORENT слева
        doc.setFont("helvetica", "bold")
        doc.setFontSize(9)
        doc.setTextColor(53, 99, 233)
        doc.text("MORENT | Car Rental Service", 20, 256)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(8)
        doc.setTextColor(144, 163, 191)
        doc.text("Authorized Digital Stamp", 20, 265)

        // Подпись клиента справа
        doc.setFont("helvetica", "bold")
        doc.setFontSize(9)
        doc.setTextColor(26, 32, 44)
        doc.text(rental.clientName, 125, 256)

        doc.setFont("helvetica", "normal")
        doc.setFontSize(8)
        doc.setTextColor(144, 163, 191)
        doc.text("Renter Signature", 125, 265)

        doc.addImage(qrImage, "PNG", 93, 250, 24, 24)

        // ====================================================================
        // ОТДАЕМ ГОТОВЫЙ PDF БРАУЗЕРУ
        // ====================================================================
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

// --- Вспомогательные функции для аккуратной отрисовки ---

function drawLabelValue(doc: jsPDF, label: string, value: string, x: number, y: number) {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.5)
    doc.setTextColor(144, 163, 191)
    doc.text(label, x, y)

    doc.setFont("helvetica", "bold")
    doc.setFontSize(9.5)
    doc.setTextColor(26, 32, 44)
    doc.text(value, x + 22, y, { maxWidth: 53 })
}

function drawInlineField(doc: jsPDF, label: string, value: string, x: number, y: number) {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.5)
    doc.setTextColor(144, 163, 191)
    doc.text(label, x, y)

    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    doc.setTextColor(26, 32, 44)
    doc.text(value, x + 24, y)
}

function drawTableRow(doc: jsPDF, desc: string, rate: string, amount: string, y: number) {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9.5)
    doc.setTextColor(89, 103, 128)
    doc.text(desc, 25, y)
    doc.text(rate, 130, y, { align: "right" })

    doc.setFont("helvetica", "bold")
    doc.setTextColor(26, 32, 44)
    doc.text(amount, 185, y, { align: "right" })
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

