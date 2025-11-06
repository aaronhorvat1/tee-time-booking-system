import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import ConditionalHeader from "@/components/conditional-header"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Tee Time Booking",
  description: "Book your tee time",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ConditionalHeader />
        <main>{children}</main>
      </body>
    </html>
  )
}


