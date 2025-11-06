import { prisma } from "@/lib/db"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  const now = new Date()
  const expired = await prisma.reservation.findMany({
    where: { status: "HELD", holdExpiresAt: { lt: now } },
    select: { id: true, timeSlotId: true },
  })
  if (expired.length) {
    const slotIds = expired.map((e) => e.timeSlotId)
    await prisma.$transaction([
      prisma.reservation.updateMany({
        where: { id: { in: expired.map((e) => e.id) } },
        data: { status: "EXPIRED" },
      }),
      prisma.timeSlot.updateMany({
        where: { id: { in: slotIds } },
        data: { status: "OPEN" },
      }),
    ])
  }
  return NextResponse.json({ released: expired.length })
}


