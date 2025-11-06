import { prisma } from "@/lib/db"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const { timeSlotId } = await req.json()
  await prisma.timeSlot.update({
    where: { id: timeSlotId },
    data: { status: "BLOCKED" },
  })
  return NextResponse.json({ ok: true })
}


