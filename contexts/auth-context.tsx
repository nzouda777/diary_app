"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import { authService } from "@/lib/auth"

interface User {
  id: number
  name: string
  email: string
  // Ajoutez d'autres propriétés selon votre modèle utilisateur
}

interface AuthContextType {
  user: User | null
  loading: boolean
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      try {
        // Essayer d'abord de récupérer depuis localStorage
        const storedUser = localStorage.getItem('user')
        
        if (storedUser) {
          setUser(JSON.parse(storedUser))
        } else {
          // Si pas dans localStorage, faire une requête API
          const response = await authService.getUser()
          setUser(response.data)
          localStorage.setItem('user', JSON.stringify(response.data))
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des données utilisateur:", error)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [])

  const logout = async () => {
    try {
      await authService.logout()
      localStorage.removeItem('user')
      setUser(null)
      window.location.href = "/"
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider")
  }
  return context
}