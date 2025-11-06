"use client"

import { useEffect, useMemo, useState } from "react"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Users, Flag, Calendar, Clock, User, Info } from "lucide-react"

// Golf Cart Icon Component - outline style matching the screenshot
const GolfCartIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Canopy/roof - rounded rectangle at top */}
    <path d="M3 5 L3 4 Q3 3 4 3 L20 3 Q21 3 21 4 L21 5 Q21 6 20 6 L4 6 Q3 6 3 5 Z" />
    
    {/* Left vertical support post */}
    <line x1="6" y1="6" x2="6" y2="14" />
    
    {/* Right vertical support post */}
    <line x1="12" y1="6" x2="12" y2="14" />
    
    {/* Angled support on right side */}
    <line x1="18" y1="6" x2="16" y2="14" />
    
    {/* Steering wheel on left side */}
    <circle cx="4.5" cy="10" r="1.5" />
    <circle cx="4.5" cy="10" r="0.8" />
    
    {/* Body/chassis platform */}
    <path d="M2 14 L22 14 L22 16 L2 16 Z" />
    
    {/* Golf club in middle */}
    <line x1="14" y1="9" x2="15.5" y2="12" />
    <circle cx="13.5" cy="8.5" r="0.8" />
    
    {/* Left wheel with hub detail */}
    <circle cx="6" cy="19" r="2.5" />
    <circle cx="6" cy="19" r="1.5" />
    <circle cx="6" cy="19" r="0.6" />
    
    {/* Right wheel with hub detail */}
    <circle cx="18" cy="19" r="2.5" />
    <circle cx="18" cy="19" r="1.5" />
    <circle cx="18" cy="19" r="0.6" />
    
    {/* Wheel axle connection */}
    <line x1="6" y1="16" x2="6" y2="16.5" />
    <line x1="18" y1="16" x2="18" y2="16.5" />
  </svg>
)

type Slot = {
  id: string
  startTime: string
  priceCents: number
  status: "OPEN" | "HELD" | "BOOKED" | "BLOCKED"
  capacity?: number
}

export default function WidgetPage() {
  // Initialize date with local timezone, normalized to midnight
  const getToday = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today
  }
  const [date, setDate] = useState(() => getToday())
  const [party, setParty] = useState<number | "any">("any")
  const [slots, setSlots] = useState<Slot[]>([])
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [timeStart, setTimeStart] = useState("")
  const [timeEnd, setTimeEnd] = useState("")
  const [priceRange, setPriceRange] = useState([0, 300])
  const [holes, setHoles] = useState<number | "any">("any")
  const [transportation, setTransportation] = useState<"cart" | "walking" | "any">("any")
  const [rateType, setRateType] = useState<"any" | "18holes" | "hotdeal">("any")
  const [calendarMonth, setCalendarMonth] = useState(() => getToday())

  const qs = useMemo(
    () => `?date=${format(date, "yyyy-MM-dd")}&party=${party === "any" ? 1 : party}`,
    [date, party]
  )

  useEffect(() => {
    fetch(`/api/availability${qs}`)
      .then((r) => r.json())
      .then(setSlots)
      .catch(() => setSlots([]))
  }, [qs])

  async function bookSlot(slot: Slot) {
    setSelectedSlot(slot)
    setLoading(true)
    try {
      const res = await fetch("/api/holds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timeSlotId: slot.id,
          partySize: party === "any" ? 1 : party,
          name: name || "Guest",
          email: email || "guest@example.com",
        }),
      })
      const data = await res.json()
      if (data.code) {
        // Show success message
        const successMsg = `Booking confirmed! Your confirmation code is: ${data.code}`
        alert(successMsg)
        
        // Send postMessage for Wix integration
        window.parent?.postMessage(
          { type: "BOOKING_CONFIRMED", code: data.code },
          "*"
        )
        
        // Reset form and close modal
        setSelectedSlot(null)
        setName("")
        setEmail("")
        
        // Refresh slots to update availability
        const refreshQs = `?date=${format(date, "yyyy-MM-dd")}&party=${party === "any" ? 1 : party}`
        fetch(`/api/availability${refreshQs}`)
          .then((r) => r.json())
          .then(setSlots)
          .catch(() => setSlots([]))
      } else {
        alert("Error: " + (data.error || "Unknown error"))
      }
    } catch (error) {
      console.error(error)
      alert("Failed to create booking")
    } finally {
      setLoading(false)
    }
  }

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(calendarMonth)
    const monthEnd = endOfMonth(calendarMonth)
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 }) // Sunday
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 }) // Sunday
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd })
  }, [calendarMonth])

  const filteredSlots = useMemo(() => {
    return slots
      .filter((slot) => {
        // Filter by price range
        const slotPrice = slot.priceCents / 100
        const maxPrice = slotPrice % 1 !== 0 ? Math.ceil(slotPrice) : slotPrice
        if (maxPrice < priceRange[0] || slotPrice > priceRange[1]) return false
        
        // Filter by status
        if (slot.status !== "OPEN") return false
        
        // Filter by time range
        if (timeStart || timeEnd) {
          const slotTime = new Date(slot.startTime)
          const slotHour = slotTime.getHours()
          if (timeStart && slotHour < parseInt(timeStart)) return false
          if (timeEnd && slotHour >= parseInt(timeEnd)) return false
        }
        
        // Filter by party size
        if (party !== "any" && slot.capacity && party > slot.capacity) return false
        
        return true
      })
      .sort((a, b) => {
        // Sort by time
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      })
  }, [slots, priceRange, timeStart, timeEnd, party])

  return (
    <div className="w-full min-h-screen bg-white">
      <div className="flex">
        {/* Left Sidebar - Filters */}
        <aside className="w-80 bg-white border-r border-gray-200 p-4 overflow-y-auto" style={{ minHeight: "100vh" }}>
          {/* Filters */}
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-lg">Filters</h2>
              <button 
                onClick={() => {
                  const today = new Date()
                  today.setHours(0, 0, 0, 0)
                  setDate(today)
                  setCalendarMonth(today)
                  setTimeStart("")
                  setTimeEnd("")
                  setParty("any")
                  setHoles("any")
                  setTransportation("any")
                  setRateType("any")
                }}
                className="text-sm text-[#7F1D1D] hover:underline"
              >
                Reset All
              </button>
            </div>

            {/* Date Filter */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <label className="font-medium">Date</label>
                </div>
                <button 
                  onClick={() => {
                    const today = new Date()
                    today.setHours(0, 0, 0, 0)
                    setDate(today)
                    setCalendarMonth(today)
                  }}
                  className="text-xs text-gray-500 hover:underline"
                >
                  Reset
                </button>
              </div>
              <div className="border rounded-lg p-3">
                <div className="flex items-center justify-between mb-3">
                  <button onClick={() => setCalendarMonth(subMonths(calendarMonth, 1))}>
                    «
                  </button>
                  <span className="font-semibold">
                    {format(calendarMonth, "MMMM yyyy")}
                  </span>
                  <button onClick={() => setCalendarMonth(addMonths(calendarMonth, 1))}>
                    »
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-xs text-center mb-2">
                  {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
                    <div key={day} className="font-semibold py-1">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day) => (
                    <button
                      key={day.toISOString()}
                      onClick={() => {
                      // Normalize the selected day to midnight in local time to avoid timezone issues
                      const normalizedDay = new Date(day)
                      normalizedDay.setHours(0, 0, 0, 0)
                      setDate(normalizedDay)
                    }}
                      className={`p-2 text-sm rounded ${
                        isSameDay(day, date)
                          ? "bg-[#7F1D1D] text-white"
                          : "hover:bg-gray-100"
                      } ${!isSameMonth(day, calendarMonth) ? "text-gray-300" : ""}`}
                    >
                      {format(day, "d")}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Time Filter */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <label className="font-medium">Time</label>
                </div>
                <button 
                  onClick={() => {
                    setTimeStart("")
                    setTimeEnd("")
                  }}
                  className="text-xs text-gray-500 hover:underline"
                >
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={timeStart}
                  onChange={(e) => setTimeStart(e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                >
                  <option value="">Start</option>
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour12 = i === 0 ? 12 : i > 12 ? i - 12 : i
                    const ampm = i >= 12 ? "PM" : "AM"
                    return (
                      <option key={i} value={i}>
                        {hour12}:00 {ampm}
                      </option>
                    )
                  })}
                </select>
                <select
                  value={timeEnd}
                  onChange={(e) => setTimeEnd(e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                >
                  <option value="">End</option>
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour12 = i === 0 ? 12 : i > 12 ? i - 12 : i
                    const ampm = i >= 12 ? "PM" : "AM"
                    return (
                      <option key={i} value={i}>
                        {hour12}:00 {ampm}
                      </option>
                    )
                  })}
                </select>
              </div>
            </div>

            {/* Golfers Filter */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <label className="font-medium">Golfers</label>
                </div>
                <button 
                  onClick={() => setParty("any")}
                  className="text-xs text-gray-500 hover:underline"
                >
                  Reset
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Any", "1", "2", "3", "4"].map((val) => (
                  <button
                    key={val}
                    onClick={() => setParty(val === "Any" ? "any" : parseInt(val))}
                    className={`px-3 py-1 rounded text-sm ${
                      (val === "Any" && party === "any") || party === parseInt(val)
                        ? "bg-[#7F1D1D] text-white"
                        : "bg-gray-100 hover:bg-gray-200"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Holes Filter */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Flag className="w-4 h-4" />
                  <label className="font-medium">Holes</label>
                </div>
                <button 
                  onClick={() => setHoles("any")}
                  className="text-xs text-gray-500 hover:underline"
                >
                  Reset
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setHoles(9)}
                  className={`px-3 py-1 rounded text-sm ${
                    holes === 9 ? "bg-[#7F1D1D] text-white" : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  9
                </button>
                <button
                  onClick={() => setHoles(18)}
                  className={`px-3 py-1 rounded text-sm ${
                    holes === 18 ? "bg-[#7F1D1D] text-white" : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  18
                </button>
              </div>
            </div>

            {/* Transportation Filter */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <GolfCartIcon className="w-4 h-4" />
                  <label className="font-medium">Transportation</label>
                </div>
                <button 
                  onClick={() => setTransportation("any")}
                  className="text-xs text-gray-500 hover:underline"
                >
                  Reset
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setTransportation("cart")}
                  className={`p-2 rounded ${
                    transportation === "cart"
                      ? "bg-[#7F1D1D] text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  <GolfCartIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setTransportation("walking")}
                  className={`p-2 rounded ${
                    transportation === "walking"
                      ? "bg-[#7F1D1D] text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  <User className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Rate Type Filter */}
            <div>
              <label className="font-medium mb-2 block">Rate Type</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: "any", label: "Any" },
                  { value: "18holes", label: "18 Holes" },
                  { value: "hotdeal", label: "Hot Deal" },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setRateType(value as any)}
                    className={`px-3 py-1 rounded text-sm ${
                      rateType === value
                        ? "bg-[#7F1D1D] text-white"
                        : "bg-gray-100 hover:bg-gray-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-4">
              <button 
                onClick={() => {
                  const prevDate = new Date(date)
                  prevDate.setDate(prevDate.getDate() - 1)
                  prevDate.setHours(0, 0, 0, 0)
                  setDate(prevDate)
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                «
              </button>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                Showing Tee Times for:{" "}
                <button
                  onClick={() => {
                    const input = document.createElement("input")
                    input.type = "date"
                    input.value = format(date, "yyyy-MM-dd")
                    input.style.position = "absolute"
                    input.style.opacity = "0"
                    input.style.pointerEvents = "none"
                    document.body.appendChild(input)
                    input.showPicker?.()
                    input.onchange = (e: any) => {
                      if (e.target.value) {
                        // Parse date string in local timezone (YYYY-MM-DD format is local, not UTC)
                        const [year, month, day] = e.target.value.split('-').map(Number)
                        const newDate = new Date(year, month - 1, day)
                        newDate.setHours(0, 0, 0, 0)
                        setDate(newDate)
                        setCalendarMonth(newDate)
                      }
                      document.body.removeChild(input)
                    }
                    input.onblur = () => {
                      if (document.body.contains(input)) {
                        document.body.removeChild(input)
                      }
                    }
                  }}
                  className="text-[#7F1D1D] hover:underline cursor-pointer"
                >
                  {format(date, "MMM dd, yyyy")}
                </button>
              </h2>
              <button 
                onClick={() => {
                  const nextDate = new Date(date)
                  nextDate.setDate(nextDate.getDate() + 1)
                  nextDate.setHours(0, 0, 0, 0)
                  setDate(nextDate)
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                »
              </button>
            </div>

            {/* Info Banner */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6 flex items-start gap-2">
              <Info className="w-5 h-5 text-[#7F1D1D] mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-700">
                Please call 724-796-1594 if you are not using all reserved tee times as you will be charged for any no-shows.
              </p>
            </div>

            {/* Tee Times Grid */}
            {filteredSlots.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No tee times available for the selected criteria.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredSlots.map((slot) => {
                  const slotTime = new Date(slot.startTime)
                  // Check if price is less than $50 and has cents, indicating dynamic pricing
                  const hasDynamicPricing = slot.priceCents < 5000 && slot.priceCents % 100 !== 0
                  const minPrice = (slot.priceCents / 100).toFixed(2)
                  const maxPrice = hasDynamicPricing ? "50.00" : minPrice

                  return (
                    <Card
                      key={slot.id}
                      className="p-4 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="space-y-3">
                        <div className="font-bold text-lg">
                          {format(slotTime, "h:mm a")}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            <span>1-{slot.capacity || 4}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Flag className="w-4 h-4" />
                            <span>{holes === "any" ? 18 : holes}</span>
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          Mannitto Golf Club
                        </div>
                        <div className="font-semibold text-lg">
                          {hasDynamicPricing ? (
                            <span>${minPrice} – ${maxPrice}</span>
                          ) : (
                            <span>${(slot.priceCents / 100).toFixed(2)}</span>
                          )}
                        </div>
                        <Button
                          onClick={() => bookSlot(slot)}
                          disabled={loading || slot.status !== "OPEN"}
                          className={`w-full !bg-[#7F1D1D] hover:!bg-[#9B2D2D] text-white ${
                            hasDynamicPricing
                              ? "!bg-orange-500 hover:!bg-orange-600"
                              : ""
                          }`}
                        >
                          {hasDynamicPricing ? "CHOOSE RATE" : "BOOK NOW"}
                        </Button>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Booking Modal/Dialog - Simple version for now */}
      {selectedSlot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Complete Your Booking</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Selected Time:</p>
                <p className="font-semibold">
                  {format(new Date(selectedSlot.startTime), "MMM dd, yyyy h:mm a")}
                </p>
              </div>
              <Input
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedSlot(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => bookSlot(selectedSlot)}
                  disabled={!email || loading}
                  className="flex-1 bg-[#7F1D1D] hover:bg-[#9B2D2D]"
                >
                  {loading ? "Processing..." : "Confirm Booking"}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
