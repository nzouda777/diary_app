"use client"

import { useState, useEffect } from "react"
import { UserTable } from "@/components/admin/user-table"
import type { User } from "@/lib/types"
import testData from "@/lib/data.json"

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simuler un chargement de données
    const loadData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 800))

      // Charger les données depuis le fichier de test
      setUsers(testData.users as User[])
      setIsLoading(false)
    }

    loadData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-200 border-t-rose-500 mx-auto"></div>
          <p className="mt-4 text-lg font-medium text-gray-700">Chargement des utilisateurs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Gestion des utilisateurs</h1>
      </div>

      <UserTable users={users} currentUserRole="SUPER_ADMIN" />
    </div>
  )
}
