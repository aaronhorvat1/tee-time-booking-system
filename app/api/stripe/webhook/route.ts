import { NextResponse } from "next/server"

export async function POST() {
  // TODO: verify Stripe signature, mark reservation BOOKED on success
  return NextResponse.json({ ok: true })
}


