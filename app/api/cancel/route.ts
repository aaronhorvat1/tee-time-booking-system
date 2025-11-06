import { prisma } from "@/lib/db"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const { code } = await req.json()
  const res = await prisma.reservation.findUnique({
    where: { code },
    include: { timeSlot: true },
  })
  if (!res) return NextResponse.json({ error: "not_found" }, { status: 404 })
  if (res.status !== "BOOKED" && res.status !== "HELD")
    return NextResponse.json({ ok: true })

  await prisma.$transaction([
    prisma.reservation.update({
      where: { id: res.id },
      data: { status: "CANCELED" },
    }),
    prisma.timeSlot.update({
      where: { id: res.timeSlotId },
      data: { status: "OPEN" },
    }),
  ])
  return NextResponse.json({ ok: true })
}


