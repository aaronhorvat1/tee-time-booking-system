"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"

type AdminSlot = {
  id: string
  startTime: string
  status: string
  priceCents: number
}

export default function AdminTeeSheet() {
  const [slots, setSlots] = useState<AdminSlot[]>([])
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(() => new Date())

  useEffect(() => {
    setLoading(true)
    fetch(
      `/api/availability?date=${format(date, "yyyy-MM-dd")}&party=2&admin=1`
    )
      .then((r) => r.json())
      .then(setSlots)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [date])

  async function block(id: string) {
    await fetch("/api/admin/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timeSlotId: id }),
    })
    setSlots((s) =>
      s.map((x) => (x.id === id ? { ...x, status: "BLOCKED" } : x))
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="font-semibold text-xl">Tee Sheet</div>
          <input
            type="date"
            className="border rounded px-2 py-1"
            value={format(date, "yyyy-MM-dd")}
            onChange={(e) => setDate(new Date(e.target.value))}
          />
        </div>
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">
            Loading...
          </div>
        ) : (
          <div className="grid gap-2">
            {slots.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between border rounded px-3 py-2"
              >
                <div>
                  {new Date(s.startTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
                <div>${(s.priceCents / 100).toFixed(2)}</div>
                <div className="text-sm">{s.status}</div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => block(s.id)}
                  disabled={s.status === "BLOCKED"}
                >
                  Block
                </Button>
              </div>
            ))}
            {slots.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No slots for this date
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}


