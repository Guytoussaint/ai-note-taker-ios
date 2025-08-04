"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { auth, type AuthUser } from "../lib/auth"

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ user: AuthUser | null; error: string | null }>
  signUp: (
    email: string,
    password: string,
    name?: string,
  ) => Promise<{ user: AuthUser | null; error: string | null; needsConfirmation?: boolean }>
  signOut: () => Promise<{ error: string | null }>
  updateProfile: (updates: { name?: string; avatar?: string }) => Promise<{ error: string | null }>
  resetPassword: (email: string) => Promise<{ error: string | null }>
  resendConfirmation: (email: string) => Promise<{ error: string | null }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial user
    auth.getCurrentUser().then((user) => {
      setUser(user)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = auth.onAuthStateChange((user) => {
      setUser(user)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string) => {
    const result = await auth.signIn(email, password)
    if (result.user) {
      setUser(result.user)
    }
    return result
  }

  const signUp = async (email: string, password: string, name?: string) => {
    const result = await auth.signUp(email, password, name)
    if (result.user) {
      setUser(result.user)
    }
    return result
  }

  const signOut = async () => {
    const result = await auth.signOut()
    if (!result.error) {
      setUser(null)
    }
    return result
  }

  const updateProfile = async (updates: { name?: string; avatar?: string }) => {
    const result = await auth.updateProfile(updates)
    if (!result.error && user) {
      setUser({ ...user, ...updates })
    }
    return result
  }

  const resetPassword = async (email: string) => {
    return await auth.resetPassword(email)
  }

  const resendConfirmation = async (email: string) => {
    return await auth.resendConfirmation(email)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        updateProfile,
        resetPassword,
        resendConfirmation,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
