import { prisma } from "@/lib/db"
import { NextResponse } from "next/server"

// Generate mock tee times for a given date
function generateMockSlots(date: Date, admin: boolean = false) {
  const slots = []
  const startHour = 7
  const endHour = 18
  const intervalMinutes = 8 // 8-minute intervals like in the screenshot
  
  // Create slots from 7:00 AM to 6:00 PM with 8-minute intervals
  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += intervalMinutes) {
      const slotDate = new Date(date)
      slotDate.setHours(hour, minute, 0, 0)
      
      // Skip if past end time
      if (hour === endHour - 1 && minute > 60 - intervalMinutes) break
      
      // Determine price - most are $50, some have dynamic pricing
      let priceCents = 5000 // $50.00 default
      let hasDynamicPricing = false
      
      // Add dynamic pricing for specific times (like 11:36 AM in screenshot)
      if (hour === 11 && minute === 36) {
        hasDynamicPricing = true
        priceCents = 3399 // Will show as $33.99 - $50.00
      } else if (hour === 10 && minute === 24) {
        hasDynamicPricing = true
        priceCents = 3599
      } else if (hour === 14 && minute === 12) {
        hasDynamicPricing = true
        priceCents = 4299
      }
      
      // Randomly mark some slots as booked/held (for admin view)
      let status: "OPEN" | "HELD" | "BOOKED" | "BLOCKED" = "OPEN"
      if (admin) {
        const rand = Math.random()
        if (rand < 0.1) status = "BOOKED"
        else if (rand < 0.15) status = "HELD"
        else if (rand < 0.18) status = "BLOCKED"
      }
      
      slots.push({
        id: `mock-${slotDate.getTime()}`,
        startTime: slotDate.toISOString(),
        priceCents: priceCents,
        status: status,
        capacity: 4,
      })
    }
  }
  
  return slots
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const dateStr = url.searchParams.get("date")!
  const party = parseInt(url.searchParams.get("party") || "1", 10)
  const admin = url.searchParams.get("admin") === "1"
  const date = new Date(dateStr + "T00:00:00")
  const next = new Date(date)
  next.setDate(next.getDate() + 1)

  try {
    const sheets = await prisma.teeSheet.findMany({
      where: { date: { gte: date, lt: next } },
      include: { slots: true, course: { include: { rules: true } } },
    })

    const slots = sheets
      .flatMap((s) =>
        s.slots.map((sl) => ({
          id: sl.id,
          startTime: sl.startTime.toISOString(),
          priceCents: sl.priceCents,
          status: sl.status,
          capacity: sl.capacity,
        }))
      )
      .filter((s) => (admin ? true : s.status === "OPEN"))

    // If we have real data, return it
    if (slots.length > 0) {
      return NextResponse.json(slots)
    }
    
    // Otherwise, fall through to mock data
    throw new Error("No real data available")
  } catch (error) {
    // Return mock data when database is unavailable or no data exists
    const mockSlots = generateMockSlots(date, admin)
    const filteredSlots = admin 
      ? mockSlots 
      : mockSlots.filter((s) => s.status === "OPEN")
    
    return NextResponse.json(filteredSlots)
  }
}


