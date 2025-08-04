"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"

interface ProfileViewProps {
  onBack: () => void
}

export function ProfileView({ onBack }: ProfileViewProps) {
  const { user, signOut, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    setError(null)

    const { error } = await updateProfile({ name })
    if (error) {
      setError(error)
    } else {
      setSuccess(true)
      setEditing(false)
      setTimeout(() => setSuccess(false), 3000)
    }

    setLoading(false)
  }

  const handleSignOut = async () => {
    setLoading(true)
    await signOut()
    setLoading(false)
  }

  if (!user) return null

  return (
    <div className="flex-1 flex flex-col">
      {/* Navigation Bar */}
      <div className="flex items-center justify-between p-4 bg-white shadow-sm">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-black">Profile</h1>
        <button
          onClick={() => setEditing(!editing)}
          className="text-[#007AFF] font-medium disabled:opacity-50"
          disabled={loading}
        >
          {editing ? "Cancel" : "Edit"}
        </button>
      </div>

      <div className="flex-1 p-6">
        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
            <p className="text-green-800 text-sm text-center">Profile updated successfully!</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-800 text-sm text-center">{error}</p>
          </div>
        )}

        {/* Profile Picture */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-gradient-to-br from-[#007AFF] to-[#0056CC] rounded-full flex items-center justify-center mx-auto mb-4">
            {user.avatar ? (
              <img
                src={user.avatar || "/placeholder.svg"}
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <span className="text-white text-2xl font-bold">{user.name?.charAt(0).toUpperCase()}</span>
            )}
          </div>
          {editing && <button className="text-[#007AFF] font-medium">Change Photo</button>}
        </div>

        {/* Profile Information */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-[#8E8E93] mb-2">Name</label>
            {editing ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-base focus:outline-none focus:border-[#007AFF] transition-colors"
              />
            ) : (
              <div className="w-full px-4 py-3 bg-[#F2F2F7] rounded-xl text-base text-black">{user.name}</div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#8E8E93] mb-2">Email</label>
            <div className="w-full px-4 py-3 bg-[#F2F2F7] rounded-xl text-base text-black">{user.email}</div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#8E8E93] mb-2">Member Since</label>
            <div className="w-full px-4 py-3 bg-[#F2F2F7] rounded-xl text-base text-black">
              {user.createdAt.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 space-y-4">
          {editing && (
            <button
              onClick={handleSave}
              disabled={loading}
              className="w-full bg-[#007AFF] text-white py-4 rounded-xl font-semibold text-base disabled:opacity-50 active:scale-98 transition-transform duration-150"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          )}

          <button
            onClick={handleSignOut}
            disabled={loading}
            className="w-full bg-red-500 text-white py-4 rounded-xl font-semibold text-base disabled:opacity-50 active:scale-98 transition-transform duration-150"
          >
            {loading ? "Signing Out..." : "Sign Out"}
          </button>
        </div>
      </div>
    </div>
  )
}
