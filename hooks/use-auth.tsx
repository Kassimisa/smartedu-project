"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"

interface User {
  id: string
  email: string
  full_name: string
  role?: "student" | "teacher"
  details?: any
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  loginAsCharacter: (character: any) => void
  register: (email: string, password: string, fullName: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      try {
        const savedUser = localStorage.getItem("demo_user")
        if (savedUser) {
          setUser(JSON.parse(savedUser))
          setLoading(false)
          return
        }
        const response = await fetch("/api/auth/me")
        if (response.ok) {
          const { user } = await response.json()
          setUser(user)
        }
      } catch (error) {
        console.error("[v0] Auth check failed:", error)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Connexion échouée")
      }

      const { user } = await response.json()
      setUser(user)
    } catch (error) {
      console.error("[v0] Login failed:", error)
      throw error
    }
  }

  const loginAsCharacter = (character: any) => {
    const mockUser: User = {
      id: character.id.toString(),
      email: `${character.full_name.toLowerCase().replace(/\s+/g, ".")}@smartedu.ma`,
      full_name: character.full_name,
      role: character.role_etudiant === 1 ? "student" : "teacher",
      details: character,
    }
    setUser(mockUser)
    localStorage.setItem("demo_user", JSON.stringify(mockUser))
  }

  const register = async (email: string, password: string, fullName: string) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name: fullName }),
    })

    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || "Inscription échouée")
    }

    const { user } = await response.json()
    setUser(user)
  }

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    localStorage.removeItem("demo_user")
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, loginAsCharacter, register, logout }}>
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
