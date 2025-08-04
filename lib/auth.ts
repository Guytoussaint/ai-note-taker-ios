import { supabase } from "./supabase"
import type { AuthUser } from "../types"

export class AuthService {
  // Sign up with email and password
  async signUp(
    email: string,
    password: string,
    name?: string,
  ): Promise<{ user: AuthUser | null; error: string | null; needsConfirmation?: boolean }> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split("@")[0],
          },
        },
      })

      if (error) {
        return { user: null, error: error.message }
      }

      if (data.user) {
        const user: AuthUser = {
          id: data.user.id,
          email: data.user.email!,
          name: data.user.user_metadata?.name || name,
          createdAt: new Date(data.user.created_at),
          emailConfirmed: data.user.email_confirmed_at !== null,
        }

        // If email is not confirmed, return special flag
        if (!data.user.email_confirmed_at) {
          return { user, error: null, needsConfirmation: true }
        }

        return { user, error: null }
      }

      return { user: null, error: "Failed to create account" }
    } catch (error) {
      return { user: null, error: "Network error. Please try again." }
    }
  }

  // Sign in with email and password
  async signIn(email: string, password: string): Promise<{ user: AuthUser | null; error: string | null }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { user: null, error: error.message }
      }

      if (data.user) {
        return {
          user: {
            id: data.user.id,
            email: data.user.email!,
            name: data.user.user_metadata?.name || data.user.email!.split("@")[0],
            avatar: data.user.user_metadata?.avatar_url,
            createdAt: new Date(data.user.created_at),
            emailConfirmed: data.user.email_confirmed_at !== null,
          },
          error: null,
        }
      }

      return { user: null, error: "Failed to sign in" }
    } catch (error) {
      return { user: null, error: "Network error. Please try again." }
    }
  }

  // Sign out
  async signOut(): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.signOut()
      return { error: error?.message || null }
    } catch (error) {
      return { error: "Failed to sign out" }
    }
  }

  // Get current user
  async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        return {
          id: user.id,
          email: user.email!,
          name: user.user_metadata?.name || user.email!.split("@")[0],
          avatar: user.user_metadata?.avatar_url,
          createdAt: new Date(user.created_at),
          emailConfirmed: user.email_confirmed_at !== null,
        }
      }

      return null
    } catch (error) {
      console.error("Failed to get current user:", error)
      return null
    }
  }

  // Update user profile
  async updateProfile(updates: { name?: string; avatar?: string }): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.updateUser({
        data: updates,
      })

      return { error: error?.message || null }
    } catch (error) {
      return { error: "Failed to update profile" }
    }
  }

  // Reset password
  async resetPassword(email: string): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email)

      return { error: error?.message || null }
    } catch (error) {
      return { error: "Failed to send reset email" }
    }
  }

  // Resend confirmation email
  async resendConfirmation(email: string): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email,
      })

      return { error: error?.message || null }
    } catch (error) {
      return { error: "Failed to resend confirmation email" }
    }
  }

  // Listen to auth state changes
  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        callback({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name || session.user.email!.split("@")[0],
          avatar: session.user.user_metadata?.avatar_url,
          createdAt: new Date(session.user.created_at),
          emailConfirmed: session.user.email_confirmed_at !== null,
        })
      } else {
        callback(null)
      }
    })
  }
}

export const auth = new AuthService()
