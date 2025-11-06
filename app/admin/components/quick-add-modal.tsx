"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { X, Calendar, Clock, DollarSign, Users } from "lucide-react"
import { format } from "date-fns"

type QuickAddModalProps = {
  date: Date
  time?: string
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function QuickAddModal({
  date,
  time,
  isOpen,
  onClose,
  onSuccess,
}: QuickAddModalProps) {
  const [bookingType, setBookingType] = useState<"open" | "reserved">("open")
  const [formData, setFormData] = useState({
    time: time || "08:00",
    capacity: "4",
    price: "50.00",
    customerName: "",
    customerEmail: "",
    partySize: "1",
  })
  const [submitting, setSubmitting] = useState(false)

  if (!isOpen) return null

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const payload = {
        date: format(date, "yyyy-MM-dd"),
        time: formData.time,
        capacity: parseInt(formData.capacity),
        priceCents: Math.round(parseFloat(formData.price) * 100),
        status: bookingType === "reserved" ? "BOOKED" : "OPEN",
        ...(bookingType === "reserved" && {
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          partySize: parseInt(formData.partySize),
        }),
      }

      // API call to create tee time
      // await fetch('/api/admin/tee-times', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(payload)
      // })

      console.log("Creating tee time:", payload)
      await new Promise((resolve) => setTimeout(resolve, 500)) // Mock delay

      alert("Tee time created successfully!")
      onSuccess()
      onClose()
      
      // Reset form
      setFormData({
        time: time || "08:00",
        capacity: "4",
        price: "50.00",
        customerName: "",
        customerEmail: "",
        partySize: "1",
      })
      setBookingType("open")
    } catch (error) {
      console.error("Failed to create tee time:", error)
      alert("Failed to create tee time. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold">Add Tee Time</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {format(date, "EEEE, MMMM d, yyyy")}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Booking Type Toggle */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={bookingType === "open" ? "default" : "outline"}
              onClick={() => setBookingType("open")}
              className={bookingType === "open" ? "bg-[#7F1D1D] hover:bg-[#9B2D2D]" : ""}
            >
              Create Open Slot
            </Button>
            <Button
              type="button"
              variant={bookingType === "reserved" ? "default" : "outline"}
              onClick={() => setBookingType("reserved")}
              className={bookingType === "reserved" ? "bg-[#7F1D1D] hover:bg-[#9B2D2D]" : ""}
            >
              Reserved Booking
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Time and Capacity */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <Clock className="w-4 h-4" />
                  Time
                </label>
                <Input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <Users className="w-4 h-4" />
                  Capacity
                </label>
                <Input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  min="1"
                  max="6"
                  required
                />
              </div>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <DollarSign className="w-4 h-4" />
                Price
              </label>
              <Input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
            </div>

            {/* Customer Details (only for reserved bookings) */}
            {bookingType === "reserved" && (
              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold">Customer Details</h3>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Customer Name</label>
                  <Input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Customer Email</label>
                  <Input
                    type="email"
                    name="customerEmail"
                    value={formData.customerEmail}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Party Size</label>
                  <Input
                    type="number"
                    name="partySize"
                    value={formData.partySize}
                    onChange={handleChange}
                    min="1"
                    max={formData.capacity}
                    required
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-[#7F1D1D] hover:bg-[#9B2D2D]"
              >
                {submitting
                  ? "Creating..."
                  : bookingType === "reserved"
                  ? "Create Reservation"
                  : "Create Open Slot"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )
}

