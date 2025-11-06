"use client"

import { useState, useEffect, useMemo } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Filter, ArrowUpDown } from "lucide-react"
import BookingDetailsModal from "@/app/admin/components/booking-details-modal"
import { format } from "date-fns"

type Booking = {
  id: string
  date: string
  time: string
  name: string
  email: string
  partySize: number
  status: "HELD" | "BOOKED" | "BLOCKED"
  priceCents: number
  code: string
  notes?: string
  paymentStatus?: string
}

export default function ListView() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"date" | "name" | "status">("date")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchAllBookings()
  }, [])

  const fetchAllBookings = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/bookings')
      const bookingsData = await response.json()
      setBookings(bookingsData)
    } catch (error) {
      console.error("Failed to fetch bookings:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAndSortedBookings = useMemo(() => {
    let filtered = bookings

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (b) =>
          b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          b.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          b.code.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((b) => b.status === statusFilter)
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0

      if (sortBy === "date") {
        comparison = new Date(a.date + " " + a.time).getTime() - new Date(b.date + " " + b.time).getTime()
      } else if (sortBy === "name") {
        comparison = a.name.localeCompare(b.name)
      } else if (sortBy === "status") {
        comparison = a.status.localeCompare(b.status)
      }

      return sortOrder === "asc" ? comparison : -comparison
    })

    return filtered
  }, [bookings, searchTerm, statusFilter, sortBy, sortOrder])

  const toggleSort = (field: "date" | "name" | "status") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(field)
      setSortOrder("asc")
    }
  }

  const statusColors = {
    BOOKED: "bg-green-100 text-green-800",
    HELD: "bg-yellow-100 text-yellow-800",
    BLOCKED: "bg-red-100 text-red-800",
  }

  const handleRowClick = (booking: Booking) => {
    setSelectedBooking(booking)
    setShowModal(true)
  }

  return (
    <div className="space-y-4">
      <Card className="p-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, email, or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7F1D1D]"
            >
              <option value="all">All Status</option>
              <option value="BOOKED">Booked</option>
              <option value="HELD">Held</option>
              <option value="BLOCKED">Blocked</option>
            </select>
          </div>

          {/* Refresh Button */}
          <Button
            variant="outline"
            onClick={fetchAllBookings}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </Button>
        </div>

        {/* Results Count */}
        <div className="text-sm text-muted-foreground mb-4">
          Showing {filteredAndSortedBookings.length} of {bookings.length} bookings
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">
            Loading bookings...
          </div>
        ) : filteredAndSortedBookings.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No bookings found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-semibold">
                    <button
                      onClick={() => toggleSort("date")}
                      className="flex items-center gap-1 hover:text-[#7F1D1D]"
                    >
                      Date/Time
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="text-left p-3 font-semibold">
                    <button
                      onClick={() => toggleSort("name")}
                      className="flex items-center gap-1 hover:text-[#7F1D1D]"
                    >
                      Customer
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="text-left p-3 font-semibold">Party</th>
                  <th className="text-left p-3 font-semibold">
                    <button
                      onClick={() => toggleSort("status")}
                      className="flex items-center gap-1 hover:text-[#7F1D1D]"
                    >
                      Status
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="text-left p-3 font-semibold">Price</th>
                  <th className="text-left p-3 font-semibold">Code</th>
                  <th className="text-left p-3 font-semibold">Payment</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    onClick={() => handleRowClick(booking)}
                    className="border-b hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <td className="p-3">
                      <div className="font-medium">{format(new Date(booking.date), "MMM d, yyyy")}</div>
                      <div className="text-sm text-muted-foreground">{booking.time}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium">{booking.name}</div>
                      <div className="text-sm text-muted-foreground">{booking.email}</div>
                    </td>
                    <td className="p-3">{booking.partySize}</td>
                    <td className="p-3">
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          statusColors[booking.status]
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="p-3 font-medium">
                      ${(booking.priceCents / 100).toFixed(2)}
                    </td>
                    <td className="p-3 font-mono text-sm">{booking.code}</td>
                    <td className="p-3">
                      <span
                        className={`text-sm ${
                          booking.paymentStatus === "Paid"
                            ? "text-green-600 font-medium"
                            : "text-yellow-600"
                        }`}
                      >
                        {booking.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Booking Details Modal */}
      {showModal && selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            setSelectedBooking(null)
          }}
          onUpdate={fetchAllBookings}
        />
      )}
    </div>
  )
}

