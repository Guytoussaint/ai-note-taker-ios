"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"

interface EmailConfirmationViewProps {
  user: { email: string; name?: string }
  onSignOut: () => void
}

export function EmailConfirmationView({ user, onSignOut }: EmailConfirmationViewProps) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { resendConfirmation } = useAuth()

  const handleResendConfirmation = async () => {
    setLoading(true)
    setError(null)
    setMessage(null)

    const { error } = await resendConfirmation(user.email)
    if (error) {
      setError(error)
    } else {
      setMessage("Confirmation email sent! Please check your inbox.")
      setTimeout(() => setMessage(null), 5000)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#F2F2F7] font-sf-pro">
      <div className="max-w-sm mx-auto bg-[#F2F2F7] min-h-screen relative overflow-hidden">
        {/* Status Bar Simulation */}
        <div className="h-11 bg-transparent flex items-center justify-between px-6 pt-2">
          <span className="text-sm font-semibold">9:41</span>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-2 bg-black rounded-sm"></div>
            <div className="w-6 h-3 border border-black rounded-sm">
              <div className="w-4 h-1.5 bg-black rounded-sm m-0.5"></div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 text-center">
          {/* Icon */}
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

          {/* Title and Message */}
          <h1 className="text-2xl font-bold text-black mb-4">Confirm Your Email</h1>
          <p className="text-[#8E8E93] text-base mb-2">
            Hi {user.name || user.email.split("@")[0]}! We've sent a confirmation link to:
          </p>
          <p className="text-black font-semibold mb-8">{user.email}</p>
          <p className="text-[#8E8E93] text-sm mb-8">
            Please check your email and click the confirmation link to access all features of the app.
          </p>

          {/* Success/Error Messages */}
          {message && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-green-800 text-sm">{message}</p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-4 mb-8">
            <button
              onClick={handleResendConfirmation}
              disabled={loading}
              className="w-full bg-[#007AFF] text-white py-4 rounded-xl font-semibold text-base disabled:opacity-50 active:scale-98 transition-transform duration-150"
            >
              {loading ? "Sending..." : "Resend Confirmation Email"}
            </button>

            <button
              onClick={onSignOut}
              className="w-full bg-white border border-gray-200 text-gray-700 py-4 rounded-xl font-medium text-base active:scale-98 transition-transform duration-150"
            >
              Sign Out
            </button>
          </div>

          {/* Help Text */}
          <div className="text-xs text-[#8E8E93] space-y-2">
            <p>Didn't receive the email?</p>
            <p>• Check your spam/junk folder</p>
            <p>• Make sure {user.email} is correct</p>
            <p>• Try resending the confirmation email</p>
          </div>
        </div>
      </div>
    </div>
  )
}
