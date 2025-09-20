"use client"

import { useState, useEffect } from "react"
import { ContentTable } from "@/components/admin/content-table"
import type { Content } from "@/lib/types"
import testData from "@/lib/data.json"

export default function AdminContent() {
  const [contents, setContents] = useState<Content[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simuler un chargement de données
    const loadData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 800))

      // Charger les données depuis le fichier de test
      setContents(testData.contents as Content[])
      setIsLoading(false)
    }

    loadData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-200 border-t-rose-500 mx-auto"></div>
          <p className="mt-4 text-lg font-medium text-gray-700">Chargement des contenus...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Gestion des contenus</h1>
      </div>

      <ContentTable contents={contents} />
    </div>
  )
}
