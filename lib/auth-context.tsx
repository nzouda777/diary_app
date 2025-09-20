"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"
import type { User, AuthState } from "@/lib/types"
import testData from "@/lib/data.json"

const AuthContext = createContext<AuthState>({
  isAuthenticated: false,
  user: null,
  login: async () => false,
  logout: () => {},
  register: async () => false,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const router = useRouter()

  // Simuler le chargement de l'état d'authentification au démarrage
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
        setIsAuthenticated(true)
      } catch (error) {
        console.error("Erreur lors du chargement de l'utilisateur:", error)
        localStorage.removeItem("user")
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Simuler un appel API
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Rechercher l'utilisateur dans les données de test
      const foundUser = testData.users.find((u) => u.email === email)

      if (!foundUser) {
        toast({
          title: "Erreur de connexion",
          description: "Email ou mot de passe incorrect",
          variant: "destructive",
        })
        return false
      }

      // Dans un vrai système, on vérifierait le mot de passe ici
      // Pour la démo, on accepte n'importe quel mot de passe

      // Stocker l'utilisateur dans le localStorage
      localStorage.setItem("user", JSON.stringify(foundUser))
      setUser(foundUser as User)
      setIsAuthenticated(true)

      toast({
        title: "Connexion réussie",
        description: `Bienvenue, ${foundUser.name}!`,
      })

      return true
    } catch (error) {
      console.error("Erreur lors de la connexion:", error)
      toast({
        title: "Erreur de connexion",
        description: "Une erreur est survenue lors de la connexion",
        variant: "destructive",
      })
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem("user")
    setUser(null)
    setIsAuthenticated(false)
    router.push("/login")
    toast({
      title: "Déconnexion réussie",
      description: "Vous avez été déconnecté avec succès",
    })
  }

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      // Simuler un appel API
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Vérifier si l'email existe déjà
      const existingUser = testData.users.find((u) => u.email === email)
      if (existingUser) {
        toast({
          title: "Erreur d'inscription",
          description: "Cet email est déjà utilisé",
          variant: "destructive",
        })
        return false
      }

      // Créer un nouvel utilisateur (dans un vrai système, cela serait fait côté serveur)
      const newUser: User = {
        id: `user${Date.now()}`,
        name,
        username: name.toLowerCase().replace(/\s+/g, ""),
        email,
        image: "/placeholder.svg?height=40&width=40",
        bio: null,
        role: "USER",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // Stocker l'utilisateur dans le localStorage
      localStorage.setItem("user", JSON.stringify(newUser))
      setUser(newUser)
      setIsAuthenticated(true)

      toast({
        title: "Inscription réussie",
        description: `Bienvenue, ${name}!`,
      })

      return true
    } catch (error) {
      console.error("Erreur lors de l'inscription:", error)
      toast({
        title: "Erreur d'inscription",
        description: "Une erreur est survenue lors de l'inscription",
        variant: "destructive",
      })
      return false
    }
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, register }}>
      {!isLoading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
