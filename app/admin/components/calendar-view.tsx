"use client"

import { useState, useEffect } from "react"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from "date-fns"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import BookingDetailsModal from "@/app/admin/components/booking-details-modal"
import QuickAddModal from "@/app/admin/components/quick-add-modal"

type BookingSummary = {
  date: string
  bookings: Array<{
    id: string
    time: string
    name: string
    email: string
    partySize: number
    status: "HELD" | "BOOKED" | "BLOCKED"
    priceCents: number
    code: string
  }>
}

type ViewMode = "month" | "week" | "day"

export default function CalendarView() {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [currentDate, setCurrentDate] = useState(new Date())
  const [bookingsByDate, setBookingsByDate] = useState<Record<string, BookingSummary>>({})
  const [loading, setLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<any>(null)
  const [showModal, setShowModal] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>("month")
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [quickAddDate, setQuickAddDate] = useState<Date>(new Date())
  const [quickAddTime, setQuickAddTime] = useState<string | undefined>()

  useEffect(() => {
    fetchMonthBookings()
  }, [currentMonth])

  const fetchMonthBookings = async () => {
    setLoading(true)
    try {
      // Fetch bookings for the entire month
      const start = startOfMonth(currentMonth)
      const end = endOfMonth(currentMonth)
      
      const response = await fetch(
        `/api/admin/bookings?start=${format(start, 'yyyy-MM-dd')}&end=${format(end, 'yyyy-MM-dd')}`
      )
      const bookingsData = await response.json()
      
      // Group bookings by date
      const grouped: Record<string, BookingSummary> = {}
      
      bookingsData.forEach((booking: any) => {
        const dateKey = booking.date
        if (!grouped[dateKey]) {
          grouped[dateKey] = {
            date: dateKey,
            bookings: []
          }
        }
        grouped[dateKey].bookings.push(booking)
      })
      
      setBookingsByDate(grouped)
    } catch (error) {
      console.error("Failed to fetch bookings:", error)
    } finally {
      setLoading(false)
    }
  }

  const previousMonth = () => setCurrentMonth(subMonths(currentMonth, 1))
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  const goToToday = () => {
    const today = new Date()
    setCurrentMonth(today)
    setCurrentDate(today)
  }

  const previousPeriod = () => {
    if (viewMode === "month") {
      setCurrentMonth(subMonths(currentMonth, 1))
    } else if (viewMode === "week") {
      const newDate = new Date(currentDate)
      newDate.setDate(newDate.getDate() - 7)
      setCurrentDate(newDate)
      setCurrentMonth(newDate)
    } else {
      const newDate = new Date(currentDate)
      newDate.setDate(newDate.getDate() - 1)
      setCurrentDate(newDate)
      setCurrentMonth(newDate)
    }
  }

  const nextPeriod = () => {
    if (viewMode === "month") {
      setCurrentMonth(addMonths(currentMonth, 1))
    } else if (viewMode === "week") {
      const newDate = new Date(currentDate)
      newDate.setDate(newDate.getDate() + 7)
      setCurrentDate(newDate)
      setCurrentMonth(newDate)
    } else {
      const newDate = new Date(currentDate)
      newDate.setDate(newDate.getDate() + 1)
      setCurrentDate(newDate)
      setCurrentMonth(newDate)
    }
  }

  // Get all days to display (including padding days from prev/next month)
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart)
  const calendarEnd = endOfWeek(monthEnd)
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const handleBookingClick = (booking: any) => {
    console.log("Booking clicked:", booking)
    setSelectedBooking(booking)
    setShowModal(true)
  }

  const handleSlotClick = (date: Date, time?: string) => {
    setQuickAddDate(date)
    setQuickAddTime(time)
    setShowQuickAdd(true)
  }

  const getHeaderTitle = () => {
    if (viewMode === "month") {
      return format(currentMonth, "MMMM yyyy")
    } else if (viewMode === "week") {
      const weekStart = startOfWeek(currentDate)
      const weekEnd = endOfWeek(currentDate)
      return `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`
    } else {
      return format(currentDate, "EEEE, MMMM d, yyyy")
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">
              {getHeaderTitle()}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex border rounded-md mr-4">
              <button
                onClick={() => setViewMode("month")}
                className={`px-3 py-1 text-sm ${
                  viewMode === "month"
                    ? "bg-[#7F1D1D] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                } rounded-l-md transition-colors`}
              >
                Month
              </button>
              <button
                onClick={() => setViewMode("week")}
                className={`px-3 py-1 text-sm border-l border-r ${
                  viewMode === "week"
                    ? "bg-[#7F1D1D] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                } transition-colors`}
              >
                Week
              </button>
              <button
                onClick={() => setViewMode("day")}
                className={`px-3 py-1 text-sm ${
                  viewMode === "day"
                    ? "bg-[#7F1D1D] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                } rounded-r-md transition-colors`}
              >
                Today
              </button>
            </div>

            <Button variant="outline" size="icon" onClick={previousPeriod}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={nextPeriod}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">
            Loading calendar...
          </div>
        ) : viewMode === "month" ? (
          <div className="grid grid-cols-7 gap-2">
            {/* Week day headers */}
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center font-semibold text-sm text-muted-foreground py-2"
              >
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {calendarDays.map((day) => {
              const dateKey = format(day, "yyyy-MM-dd")
              const dayBookings = bookingsByDate[dateKey]?.bookings || []
              const isCurrentMonth = isSameMonth(day, currentMonth)
              const isToday = isSameDay(day, new Date())

              return (
                <button
                  key={day.toString()}
                  onClick={() => handleSlotClick(day)}
                  className={`
                    min-h-[120px] border rounded-lg p-2 transition-colors text-left w-full relative group
                    ${!isCurrentMonth ? "bg-muted/30 text-muted-foreground" : "bg-background hover:bg-[#7F1D1D]/5"}
                    ${isToday ? "border-[#7F1D1D] border-2" : ""}
                  `}
                >
                  <div className={`text-sm font-medium mb-1 ${isToday ? "text-[#7F1D1D] font-bold" : ""}`}>
                    {format(day, "d")}
                  </div>

                  {/* Bookings for this day */}
                  <div className="space-y-1">
                    {dayBookings.slice(0, 3).map((booking) => (
                      <button
                        key={booking.id}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleBookingClick(booking)
                        }}
                        className={`
                          w-full text-left text-xs px-2 py-1 rounded truncate transition-colors
                          ${booking.status === "BOOKED" ? "bg-green-100 text-green-800 hover:bg-green-200" : ""}
                          ${booking.status === "HELD" ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200" : ""}
                          ${booking.status === "BLOCKED" ? "bg-red-100 text-red-800 hover:bg-red-200" : ""}
                        `}
                      >
                        {booking.time} - {booking.name}
                      </button>
                    ))}
                    {dayBookings.length > 3 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          // Could open a modal showing all bookings for the day
                        }}
                        className="text-xs text-muted-foreground text-center w-full hover:text-foreground"
                      >
                        +{dayBookings.length - 3} more
                      </button>
                    )}
                    {dayBookings.length === 0 && (
                      <div className="absolute bottom-2 left-0 right-0 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-xs text-[#7F1D1D] font-medium">+ Add tee time</span>
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        ) : viewMode === "week" ? (
          <WeekView 
            currentDate={currentDate} 
            bookingsByDate={bookingsByDate} 
            onBookingClick={handleBookingClick}
            onSlotClick={handleSlotClick}
          />
        ) : (
          <DayView 
            currentDate={currentDate} 
            bookingsByDate={bookingsByDate} 
            onBookingClick={handleBookingClick}
            onSlotClick={handleSlotClick}
          />
        )}

        {/* Legend */}
        <div className="flex items-center gap-6 mt-6 pt-6 border-t">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-100 border border-green-200"></div>
            <span className="text-sm">Booked</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-yellow-100 border border-yellow-200"></div>
            <span className="text-sm">Held</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-100 border border-red-200"></div>
            <span className="text-sm">Blocked</span>
          </div>
        </div>
      </Card>

      {/* Booking Details Modal */}
      {showModal && selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          isOpen={showModal}
          onClose={() => {
            console.log("Modal closing")
            setShowModal(false)
            setSelectedBooking(null)
          }}
          onUpdate={fetchMonthBookings}
        />
      )}
      {console.log("Modal state - showModal:", showModal, "selectedBooking:", selectedBooking)}

      {/* Quick Add Modal */}
      <QuickAddModal
        date={quickAddDate}
        time={quickAddTime}
        isOpen={showQuickAdd}
        onClose={() => setShowQuickAdd(false)}
        onSuccess={fetchMonthBookings}
      />
    </div>
  )
}

// Week View Component
function WeekView({ currentDate, bookingsByDate, onBookingClick, onSlotClick }: {
  currentDate: Date
  bookingsByDate: Record<string, BookingSummary>
  onBookingClick: (booking: any) => void
  onSlotClick: (date: Date, time?: string) => void
}) {
  const weekStart = startOfWeek(currentDate)
  const weekDays = eachDayOfInterval({ start: weekStart, end: endOfWeek(currentDate) })
  const hours = Array.from({ length: 14 }, (_, i) => i + 7) // 7 AM to 8 PM

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[800px]">
        {/* Week day headers */}
        <div className="grid grid-cols-8 border-b">
          <div className="p-2 text-sm font-semibold text-muted-foreground">Time</div>
          {weekDays.map((day) => {
            const isToday = isSameDay(day, new Date())
            return (
              <div
                key={day.toString()}
                className={`p-2 text-center ${isToday ? "bg-[#7F1D1D]/10" : ""}`}
              >
                <div className={`text-sm font-semibold ${isToday ? "text-[#7F1D1D]" : ""}`}>
                  {format(day, "EEE")}
                </div>
                <div className={`text-lg ${isToday ? "text-[#7F1D1D] font-bold" : ""}`}>
                  {format(day, "d")}
                </div>
              </div>
            )
          })}
        </div>

        {/* Time slots */}
        <div className="grid grid-cols-8">
          {hours.map((hour) => (
            <div key={hour} className="contents">
              {/* Time label */}
              <div className="border-b border-r p-2 text-sm text-muted-foreground bg-gray-50">
                {format(new Date().setHours(hour, 0), "h:00 a")}
              </div>

              {/* Each day column */}
              {weekDays.map((day) => {
                const dateKey = format(day, "yyyy-MM-dd")
                const dayBookings = bookingsByDate[dateKey]?.bookings || []
                
                // Filter bookings for this hour
                const hourBookings = dayBookings.filter(booking => {
                  const bookingHour = parseInt(booking.time.split(":")[0])
                  const isPM = booking.time.includes("PM")
                  const adjustedHour = isPM && bookingHour !== 12 ? bookingHour + 12 : bookingHour
                  return adjustedHour === hour
                })

                return (
                  <button
                    key={`${day}-${hour}`}
                    onClick={() => hourBookings.length === 0 && onSlotClick(day, format(new Date().setHours(hour, 0), "HH:mm"))}
                    disabled={hourBookings.length > 0}
                    className={`border-b border-r p-1 min-h-[80px] transition-colors text-left w-full ${
                      hourBookings.length === 0 
                        ? "hover:bg-[#7F1D1D]/5 cursor-pointer relative group" 
                        : "cursor-default"
                    }`}
                  >
                    {hourBookings.length === 0 && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-xs text-[#7F1D1D] font-medium">+ Add</span>
                      </div>
                    )}
                    <div className="space-y-1">
                      {hourBookings.map((booking) => (
                        <button
                          key={booking.id}
                          onClick={(e) => {
                            e.stopPropagation()
                            onBookingClick(booking)
                          }}
                          className={`
                            w-full text-left text-xs px-2 py-1 rounded transition-colors
                            ${booking.status === "BOOKED" ? "bg-green-100 text-green-800 hover:bg-green-200" : ""}
                            ${booking.status === "HELD" ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200" : ""}
                            ${booking.status === "BLOCKED" ? "bg-red-100 text-red-800 hover:bg-red-200" : ""}
                          `}
                        >
                          <div className="font-medium">{booking.time}</div>
                          <div className="truncate">{booking.name}</div>
                        </button>
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Day View Component
function DayView({ currentDate, bookingsByDate, onBookingClick, onSlotClick }: {
  currentDate: Date
  bookingsByDate: Record<string, BookingSummary>
  onBookingClick: (booking: any) => void
  onSlotClick: (date: Date, time?: string) => void
}) {
  const dateKey = format(currentDate, "yyyy-MM-dd")
  const dayBookings = bookingsByDate[dateKey]?.bookings || []
  const hours = Array.from({ length: 14 }, (_, i) => i + 7) // 7 AM to 8 PM

  return (
    <div className="space-y-2">
      {hours.map((hour) => {
        const timeLabel = format(new Date().setHours(hour, 0), "h:00 a")
        
        // Filter bookings for this hour
        const hourBookings = dayBookings.filter(booking => {
          const bookingHour = parseInt(booking.time.split(":")[0])
          const isPM = booking.time.includes("PM")
          const adjustedHour = isPM && bookingHour !== 12 ? bookingHour + 12 : bookingHour
          return adjustedHour === hour
        })

        return (
          <div key={hour} className="flex border rounded-lg overflow-hidden">
            <div className="w-24 p-4 bg-gray-50 border-r flex items-start justify-end">
              <span className="text-sm font-medium text-muted-foreground">{timeLabel}</span>
            </div>
            <button
              onClick={() => hourBookings.length === 0 && onSlotClick(currentDate, timeLabel)}
              disabled={hourBookings.length > 0}
              className={`flex-1 p-2 min-h-[80px] text-left w-full ${
                hourBookings.length === 0 
                  ? "hover:bg-[#7F1D1D]/5 cursor-pointer relative group" 
                  : "cursor-default"
              }`}
            >
              {hourBookings.length === 0 ? (
                <div className="text-sm text-muted-foreground italic p-2 relative">
                  <span className="group-hover:opacity-0 transition-opacity">No bookings</span>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-sm text-[#7F1D1D] font-medium">+ Click to add tee time</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {hourBookings.map((booking) => (
                    <button
                      key={booking.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        onBookingClick(booking)
                      }}
                      className={`
                        text-left p-3 rounded-lg border-2 transition-all hover:shadow-md
                        ${booking.status === "BOOKED" ? "bg-green-50 border-green-200 hover:bg-green-100" : ""}
                        ${booking.status === "HELD" ? "bg-yellow-50 border-yellow-200 hover:bg-yellow-100" : ""}
                        ${booking.status === "BLOCKED" ? "bg-red-50 border-red-200 hover:bg-red-100" : ""}
                      `}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-semibold text-sm">{booking.time}</span>
                        <span
                          className={`
                            text-xs px-2 py-0.5 rounded-full font-medium
                            ${booking.status === "BOOKED" ? "bg-green-200 text-green-800" : ""}
                            ${booking.status === "HELD" ? "bg-yellow-200 text-yellow-800" : ""}
                            ${booking.status === "BLOCKED" ? "bg-red-200 text-red-800" : ""}
                          `}
                        >
                          {booking.status}
                        </span>
                      </div>
                      <div className="text-sm font-medium mb-1">{booking.name}</div>
                      <div className="text-xs text-muted-foreground">{booking.email}</div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t">
                        <span className="text-xs text-muted-foreground">
                          Party of {booking.partySize}
                        </span>
                        <span className="text-sm font-semibold">
                          ${(booking.priceCents / 100).toFixed(2)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </button>
          </div>
        )
      })}
    </div>
  )
}

