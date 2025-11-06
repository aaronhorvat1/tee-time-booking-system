import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto text-center space-y-8">
        <h1 className="text-4xl font-bold">Book Your Tee Time</h1>
        <p className="text-xl text-muted-foreground">
          Reserve your spot on the course with ease
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/widget">
            <Button size="lg">Book Now</Button>
          </Link>
          <Link href="/admin">
            <Button variant="outline" size="lg">Admin Portal</Button>
          </Link>
        </div>
        <div className="grid md:grid-cols-2 gap-4 mt-12">
          <Card>
            <CardHeader>
              <CardTitle>Public Booking</CardTitle>
              <CardDescription>Widget-friendly booking interface</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/widget">
                <Button variant="outline" className="w-full">View Widget</Button>
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Admin Dashboard</CardTitle>
              <CardDescription>Manage tee sheets and bookings</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/admin">
                <Button variant="outline" className="w-full">Admin Access</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}


