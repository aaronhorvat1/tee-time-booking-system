"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import AdminPanel from "@/app/admin/admin-panel"

export default function AdminAuthWrapper({ hasSession }: { hasSession: boolean }) {
  const [showBypass, setShowBypass] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isBypassed, setIsBypassed] = useState(false)

  useEffect(() => {
    // Check if bypass is already active
    const bypassFlag = localStorage.getItem("admin_bypass")
    if (bypassFlag === "true") {
      setIsBypassed(true)
    }
  }, [])

  const handleBypassSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === "1234") {
      localStorage.setItem("admin_bypass", "true")
      setIsBypassed(true)
      setError("")
      setShowBypass(false)
    } else {
      setError("Invalid password")
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("admin_bypass")
    setIsBypassed(false)
  }

  // If user has a real session or has bypassed, show admin panel
  if (hasSession || isBypassed) {
    return (
      <div>
        {isBypassed && !hasSession && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4">
            <div className="flex items-center justify-between">
              <p className="font-medium">⚠️ Development Bypass Mode Active</p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleLogout}
              >
                Exit Bypass
              </Button>
            </div>
          </div>
        )}
        <AdminPanel />
      </div>
    )
  }

  // Show login options
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h1 className="text-2xl font-bold mb-4">Admin Access</h1>
      <p className="text-muted-foreground mb-8">
        Please sign in with Google to access the admin panel
      </p>
      
      <div className="flex flex-col gap-4 max-w-sm mx-auto">
        <Link href="/api/auth/signin">
          <Button className="w-full">Sign in with Google</Button>
        </Link>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or
            </span>
          </div>
        </div>

        {!showBypass ? (
          <Button 
            variant="outline" 
            onClick={() => setShowBypass(true)}
            className="w-full"
          >
            Bypass (Dev)
          </Button>
        ) : (
          <form onSubmit={handleBypassSubmit} className="space-y-3">
            <div className="text-left">
              <label className="text-sm font-medium mb-1 block">
                Development Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full"
                autoFocus
              />
              {error && (
                <p className="text-sm text-red-600 mt-1">{error}</p>
              )}
            </div>
            <div className="flex gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setShowBypass(false)
                  setPassword("")
                  setError("")
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                Submit
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

