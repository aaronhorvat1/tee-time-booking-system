import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { randomBytes } from "crypto"

export async function POST(req: Request) {
  const { timeSlotId, partySize, name, email } = await req.json()
  
  try {
    const slot = await prisma.timeSlot.findUnique({
      where: { id: timeSlotId },
    })
    
    if (!slot || slot.status !== "OPEN") {
      // If it's a mock slot, allow the booking
      if (timeSlotId.startsWith("mock-")) {
        const code = randomBytes(4).toString("hex").toUpperCase()
        const holdExpiresAt = new Date(Date.now() + 15 * 60 * 1000)
        return NextResponse.json({ code, holdExpiresAt })
      }
      return NextResponse.json({ error: "slot_unavailable" }, { status: 409 })
    }

    const code = randomBytes(4).toString("hex").toUpperCase()
    const holdExpiresAt = new Date(Date.now() + 15 * 60 * 1000)

    await prisma.$transaction([
      prisma.timeSlot.update({
        where: { id: timeSlotId },
        data: { status: "HELD" },
      }),
      prisma.reservation.create({
        data: {
          timeSlotId,
          email,
          name,
          partySize,
          priceCents: slot.priceCents,
          code,
          holdExpiresAt,
          status: "HELD",
        },
      }),
    ])

    return NextResponse.json({ code, holdExpiresAt })
  } catch (error) {
    // For mock data, just return a success response
    if (timeSlotId.startsWith("mock-")) {
      const code = randomBytes(4).toString("hex").toUpperCase()
      const holdExpiresAt = new Date(Date.now() + 15 * 60 * 1000)
      return NextResponse.json({ code, holdExpiresAt })
    }
    throw error
  }
}


