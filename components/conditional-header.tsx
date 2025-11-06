"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function ConditionalHeader() {
  const pathname = usePathname()
  const isWidgetRoute = pathname?.startsWith("/widget")

  if (isWidgetRoute) {
    return null
  }

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold">
          Tee Time Booking
        </Link>
        <nav className="flex gap-4">
          <Link href="/widget" className="text-sm hover:underline">
            Book Now
          </Link>
          <Link href="/admin" className="text-sm hover:underline">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  )
}

