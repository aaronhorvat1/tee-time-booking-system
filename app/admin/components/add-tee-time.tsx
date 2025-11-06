"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Calendar, Clock, DollarSign, Users, FileText } from "lucide-react"
import { format } from "date-fns"

export default function AddTeeTime() {
  const [formData, setFormData] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    time: "08:00",
    capacity: "4",
    price: "50.00",
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    partySize: "1",
    notes: "",
    status: "OPEN" as "OPEN" | "BOOKED",
  })

  const [submitting, setSubmitting] = useState(false)
  const [bookingType, setBookingType] = useState<"open" | "reserved">("open")

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const payload = {
        date: formData.date,
        time: formData.time,
        capacity: parseInt(formData.capacity),
        priceCents: Math.round(parseFloat(formData.price) * 100),
        status: bookingType === "reserved" ? "BOOKED" : "OPEN",
        ...(bookingType === "reserved" && {
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          customerPhone: formData.customerPhone,
          partySize: parseInt(formData.partySize),
          notes: formData.notes,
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

      alert(
        bookingType === "reserved"
          ? "Reserved tee time created successfully!"
          : "Open tee time created successfully!"
      )

      // Reset form
      setFormData({
        date: format(new Date(), "yyyy-MM-dd"),
        time: "08:00",
        capacity: "4",
        price: "50.00",
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        partySize: "1",
        notes: "",
        status: "OPEN",
      })
    } catch (error) {
      console.error("Failed to create tee time:", error)
      alert("Failed to create tee time. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleBulkCreate = () => {
    // TODO: Implement bulk creation modal
    alert("Bulk creation feature coming soon! This will allow you to create multiple tee times at once.")
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Add Tee Time</h2>
          <p className="text-muted-foreground">
            Create a new tee time slot or make a manual reservation
          </p>
        </div>

        {/* Booking Type Toggle */}
        <div className="flex gap-2 mb-6">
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
            Create Reserved Booking
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleBulkCreate}
            className="ml-auto"
          >
            Bulk Create
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tee Time Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg border-b pb-2">Tee Time Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <Calendar className="w-4 h-4" />
                  Date
                </label>
                <Input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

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
            </div>
          </div>

          {/* Customer Details (only for reserved bookings) */}
          {bookingType === "reserved" && (
            <div className="space-y-4 border-t pt-4">
              <h3 className="font-semibold text-lg border-b pb-2">Customer Details</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <label className="text-sm font-medium">Phone Number (Optional)</label>
                  <Input
                    type="tel"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleChange}
                    placeholder="(555) 123-4567"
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

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <FileText className="w-4 h-4" />
                  Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Add any special notes or requirements..."
                  className="w-full min-h-[100px] border rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#7F1D1D]"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              type="submit"
              disabled={submitting}
              className="bg-[#7F1D1D] hover:bg-[#9B2D2D]"
            >
              {submitting
                ? "Creating..."
                : bookingType === "reserved"
                ? "Create Reserved Booking"
                : "Create Open Slot"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (confirm("Are you sure you want to clear the form?")) {
                  setFormData({
                    date: format(new Date(), "yyyy-MM-dd"),
                    time: "08:00",
                    capacity: "4",
                    price: "50.00",
                    customerName: "",
                    customerEmail: "",
                    customerPhone: "",
                    partySize: "1",
                    notes: "",
                    status: "OPEN",
                  })
                }
              }}
            >
              Clear Form
            </Button>
          </div>
        </form>
      </Card>

      {/* Quick Tips Card */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h3 className="font-semibold mb-2 flex items-center gap-2">
          💡 Quick Tips
        </h3>
        <ul className="text-sm space-y-1 text-muted-foreground">
          <li>• Create open slots to make them available for public booking</li>
          <li>• Create reserved bookings for phone orders or VIP customers</li>
          <li>• Use bulk create to quickly set up multiple time slots</li>
          <li>• Party size cannot exceed the slot capacity</li>
        </ul>
      </Card>
    </div>
  )
}

