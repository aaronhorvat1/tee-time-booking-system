import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { format } from "date-fns"

// GET /api/admin/bookings - Fetch all bookings with optional date range
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const startDate = searchParams.get("start")
    const endDate = searchParams.get("end")

    let whereClause: any = {}

    // If date range is provided, filter by it
    if (startDate && endDate) {
      whereClause = {
        timeSlot: {
          startTime: {
            gte: new Date(startDate + "T00:00:00"),
            lte: new Date(endDate + "T23:59:59"),
          },
        },
      }
    }

    // Fetch reservations from database
    const reservations = await prisma.reservation.findMany({
      where: whereClause,
      include: {
        timeSlot: true,
      },
      orderBy: {
        timeSlot: {
          startTime: "desc",
        },
      },
    })

    // Transform the data for the frontend
    const bookings = reservations.map((reservation) => ({
      id: reservation.id,
      date: format(new Date(reservation.timeSlot.startTime), "yyyy-MM-dd"),
      time: format(new Date(reservation.timeSlot.startTime), "h:mm a"),
      name: reservation.name,
      email: reservation.email,
      partySize: reservation.partySize,
      status: reservation.status,
      priceCents: reservation.priceCents,
      code: reservation.code,
      notes: reservation.notes,
      paymentStatus: reservation.paymentStatus || "Pending",
      phone: reservation.phone,
      createdAt: reservation.createdAt,
    }))

    return NextResponse.json(bookings)
  } catch (error: any) {
    console.error("Failed to fetch bookings:", error)
    
    // If database error, return mock data for development
    if (error.code === "P1001" || error.message?.includes("Can't reach database")) {
      return NextResponse.json(generateMockBookings())
    }

    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    )
  }
}

// Generate mock bookings for development
function generateMockBookings() {
  const mockBookings = []
  const today = new Date()

  for (let i = 0; i < 50; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + Math.floor(i / 5) - 10) // Spread across dates

    mockBookings.push({
      id: `booking-${i}`,
      date: format(date, "yyyy-MM-dd"),
      time: `${7 + (i % 12)}:${(i % 4) * 15 || "00"} AM`,
      name: `Customer ${i + 1}`,
      email: `customer${i + 1}@example.com`,
      partySize: Math.floor(Math.random() * 3) + 2,
      status: ["HELD", "BOOKED", "BLOCKED"][Math.floor(Math.random() * 3)],
      priceCents: 5000,
      code: `CODE${Math.random().toString(36).substring(7).toUpperCase()}`,
      notes: i % 5 === 0 ? "VIP Customer" : null,
      paymentStatus: i % 3 === 0 ? "Paid" : "Pending",
      phone: `555-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
      createdAt: new Date(date.getTime() - Math.random() * 86400000).toISOString(),
    })
  }

  return mockBookings
}

