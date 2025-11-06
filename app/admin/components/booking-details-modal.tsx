"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { X, Calendar, Clock, Users, Mail, DollarSign, Hash, FileText, User } from "lucide-react"

type BookingDetailsModalProps = {
  booking: {
    id: string
    time: string
    name: string
    email: string
    partySize: number
    status: "HELD" | "BOOKED" | "BLOCKED"
    priceCents: number
    code: string
    notes?: string
    paymentStatus?: string
    phone?: string
  }
  isOpen: boolean
  onClose: () => void
  onUpdate: () => void
}

export default function BookingDetailsModal({
  booking,
  isOpen,
  onClose,
  onUpdate,
}: BookingDetailsModalProps) {
  const [notes, setNotes] = useState(booking.notes || "")
  const [saving, setSaving] = useState(false)
  const [canceling, setCanceling] = useState(false)

  if (!isOpen) return null

  const handleSaveNotes = async () => {
    setSaving(true)
    try {
      await fetch(`/api/admin/bookings/${booking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      })
      alert("Notes saved successfully")
      onUpdate()
    } catch (error) {
      console.error("Failed to save notes:", error)
      alert("Failed to save notes")
    } finally {
      setSaving(false)
    }
  }

  const handleCancelBooking = async () => {
    if (!confirm("Are you sure you want to cancel this booking?")) return
    
    setCanceling(true)
    try {
      await fetch(`/api/admin/bookings/${booking.id}`, {
        method: 'DELETE'
      })
      alert("Booking cancelled successfully")
      onUpdate()
      onClose()
    } catch (error) {
      console.error("Failed to cancel booking:", error)
      alert("Failed to cancel booking")
    } finally {
      setCanceling(false)
    }
  }

  const handleResendConfirmation = async () => {
    try {
      // API call to resend confirmation
      await new Promise(resolve => setTimeout(resolve, 500)) // Mock delay
      alert("Confirmation email sent successfully")
    } catch (error) {
      console.error("Failed to resend confirmation:", error)
      alert("Failed to send confirmation")
    }
  }

  const statusColors = {
    BOOKED: "bg-green-100 text-green-800 border-green-200",
    HELD: "bg-yellow-100 text-yellow-800 border-yellow-200",
    BLOCKED: "bg-red-100 text-red-800 border-red-200",
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold">Booking Details</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Booking ID: {booking.id}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Status Badge */}
          <div>
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${
                statusColors[booking.status]
              }`}
            >
              {booking.status}
            </span>
          </div>

          {/* Booking Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span className="font-medium">Time</span>
              </div>
              <div className="text-lg font-semibold">{booking.time}</div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4" />
                <span className="font-medium">Party Size</span>
              </div>
              <div className="text-lg font-semibold">{booking.partySize} players</div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="w-4 h-4" />
                <span className="font-medium">Name</span>
              </div>
              <div className="text-lg font-semibold">{booking.name}</div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span className="font-medium">Email</span>
              </div>
              <div className="text-lg font-semibold break-all">{booking.email}</div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <DollarSign className="w-4 h-4" />
                <span className="font-medium">Price</span>
              </div>
              <div className="text-lg font-semibold">
                ${(booking.priceCents / 100).toFixed(2)}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Hash className="w-4 h-4" />
                <span className="font-medium">Confirmation Code</span>
              </div>
              <div className="text-lg font-semibold font-mono">{booking.code}</div>
            </div>
          </div>

          {/* Payment Status */}
          <div className="border-t pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <DollarSign className="w-4 h-4" />
              <span className="font-medium">Payment Status</span>
            </div>
            <div className="text-lg">
              {booking.paymentStatus || "Pending"}
            </div>
          </div>

          {/* Notes Section */}
          <div className="border-t pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <FileText className="w-4 h-4" />
              <span className="font-medium">Admin Notes</span>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this booking..."
              className="w-full min-h-[100px] border rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#7F1D1D]"
            />
            <Button
              onClick={handleSaveNotes}
              disabled={saving}
              className="mt-2 bg-[#7F1D1D] hover:bg-[#9B2D2D]"
            >
              {saving ? "Saving..." : "Save Notes"}
            </Button>
          </div>

          {/* Actions */}
          <div className="border-t pt-4 flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={handleResendConfirmation}
            >
              Resend Confirmation
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                // Copy confirmation code to clipboard
                navigator.clipboard.writeText(booking.code)
                alert("Confirmation code copied to clipboard")
              }}
            >
              Copy Code
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelBooking}
              disabled={canceling}
            >
              {canceling ? "Canceling..." : "Cancel Booking"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

