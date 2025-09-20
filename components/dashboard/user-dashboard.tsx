"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ContentCard } from "@/components/social/content-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Book, Plus } from "lucide-react"
import Link from "next/link"

interface Content {
  id: string
  title: string
  content: string
  type: string
  createdAt: string
  userId: number
  isPrivate: boolean
}

export function UserDashboard() {
  const { user, loading } = useAuth()
  const [contents, setContents] = useState<Content[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUserContents = async () => {
      if (!user) return
      
      try {
        // Remplacez cette URL par l'endpoint de votre API
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/contents/user/${user.id}`, {
          credentials: 'include'
        })
        
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des contenus')
        }
        
        const data = await response.json()
        setContents(data)
      } catch (error) {
        console.error("Erreur:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (user) {
      fetchUserContents()
    } else {
      setIsLoading(false)
    }
  }, [user])

  if (loading || isLoading) {
    return <div className="flex justify-center p-8">Chargement...</div>
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <h2 className="text-xl font-semibold mb-4">Vous n'êtes pas connecté</h2>
        <p className="mb-4">Veuillez vous connecter pour accéder à votre tableau de bord.</p>
        <Link href="/login">
          <Button className="bg-rose-500 hover:bg-rose-600">Se connecter</Button>
        </Link>
      </div>
    )
  }

  // Filtrer les contenus par type
  const journals = contents.filter(content => content.type === "JOURNAL")
  const stories = contents.filter(content => content.type === "STORY")
  const voices = contents.filter(content => content.type === "VOICE")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bonjour, {user.name}</h1>
          <p className="text-muted-foreground">Voici votre journal personnel</p>
        </div>
        <Link href="/dashboard/new">
          <Button className="bg-rose-500 hover:bg-rose-600">
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle entrée
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Votre profil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <strong>Nom:</strong> {user.name}
          </div>
          <div>
            <strong>Email:</strong> {user.email}
          </div>
          {/* Ajoutez d'autres informations utilisateur selon votre modèle */}
        </CardContent>
      </Card>

      <Tabs defaultValue="journals" className="space-y-6">
        <TabsList>
          <TabsTrigger value="journals">Journaux</TabsTrigger>
          <TabsTrigger value="stories">Histoires</TabsTrigger>
          <TabsTrigger value="voice">Notes vocales</TabsTrigger>
        </TabsList>
        <TabsContent value="journals" className="space-y-4">
          {journals.length === 0 ? (
            <div className="text-center p-4">
              <Book className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p>Vous n'avez pas encore de journaux.</p>
              <Link href="/dashboard/new?type=JOURNAL">
                <Button variant="outline" className="mt-2">Créer un journal</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {journals.map((journal) => (
                <ContentCard 
                  key={journal.id} 
                  content={{
                    ...journal,
                    audioUrl: '',
                    updatedAt: '',
                    user: {
                      id: user.id,
                      name: user.name,
                      email: user.email
                    },
                    likesCount: 0,
                    commentsCount: 0,
                    sharesCount: 0
                  }} 
                />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="stories" className="space-y-4">
          {stories.length === 0 ? (
            <div className="text-center p-4">
              <Book className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p>Vous n'avez pas encore d'histoires.</p>
              <Link href="/dashboard/new?type=STORY">
                <Button variant="outline" className="mt-2">Créer une histoire</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => (
                <ContentCard key={story.id} content={story} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="voice" className="space-y-4">
          {voices.length === 0 ? (
            <div className="text-center p-4">
              <Book className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p>Vous n'avez pas encore de notes vocales.</p>
              <Link href="/dashboard/new?type=VOICE">
                <Button variant="outline" className="mt-2">Créer une note vocale</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {voices.map((voice) => (
                <ContentCard key={voice.id} content={voice} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}