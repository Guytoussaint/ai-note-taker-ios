"use client"

import { useState } from "react"
import { View, StyleSheet } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { LoginView } from "./LoginView"
import { SignUpView } from "./SignUpView"

type AuthView = "login" | "signup" | "forgot-password"

export function AuthScreen() {
  const [currentView, setCurrentView] = useState<AuthView>("login")

  const renderView = () => {
    switch (currentView) {
      case "login":
        return (
          <LoginView
            onSwitchToSignUp={() => setCurrentView("signup")}
            onSwitchToForgotPassword={() => setCurrentView("forgot-password")}
          />
        )
      case "signup":
        return <SignUpView onSwitchToLogin={() => setCurrentView("login")} />
      default:
        return null
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>{renderView()}</View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  content: {
    flex: 1,
  },
})
