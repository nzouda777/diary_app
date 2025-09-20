"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Book, Mic, Users, ArrowLeft, Lock, Globe, Save } from "lucide-react"
import { AudioRecorder } from "@/components/audio-recorder"
import { toast } from "@/hooks/use-toast"

export default function NewEntry() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const type = searchParams.get("type") || "journal"

  const [activeTab, setActiveTab] = useState(type)
  const [isPrivate, setIsPrivate] = useState(true)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Mettre à jour l'URL lorsque l'onglet change
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams)
    newParams.set("type", activeTab)
    router.replace(`/dashboard/new?${newParams.toString()}`, { scroll: false })
  }, [activeTab, router, searchParams])

  const handlePrivacyToggle = () => {
    setIsPrivate(!isPrivate)
  }

  const handleRecordingComplete = (blob: Blob, url: string) => {
    // Si une URL audio précédente existe, la révoquer pour libérer la mémoire
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }

    setAudioBlob(blob)
    setAudioUrl(url)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Simuler un délai de traitement
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Ici, vous implémenteriez la logique pour envoyer les données au serveur
      // Par exemple, avec un appel API ou une Server Action

      // Afficher un message de succès
      toast({
        title: "Publication créée avec succès",
        description: "Votre publication a été enregistrée.",
        variant: "default",
      })

      // Rediriger vers le tableau de bord
      router.push("/dashboard")
    } catch (error) {
      console.error("Erreur lors de la création de la publication:", error)

      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la création de votre publication.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    // Nettoyer les ressources audio si nécessaire
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }

    router.push("/dashboard")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background px-6 py-3">
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Book className="h-6 w-6 text-rose-500" />
            <span>MonJournal</span>
          </Link>
        </div>
      </header>
      <main className="flex-1 py-6">
        <div className="container max-w-3xl">
          <div className="mb-6 flex items-center">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="mr-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour
              </Button>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight">Nouvelle entrée</h1>
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="journal" className="flex items-center gap-2">
                <Book className="h-4 w-4" />
                Journal
              </TabsTrigger>
              <TabsTrigger value="story" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Histoire
              </TabsTrigger>
              <TabsTrigger value="voice" className="flex items-center gap-2">
                <Mic className="h-4 w-4" />
                Note vocale
              </TabsTrigger>
            </TabsList>
            <TabsContent value="journal">
              <form onSubmit={handleSubmit}>
                <Card>
                  <CardHeader>
                    <CardTitle>Nouvelle entrée de journal</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Titre</Label>
                      <Input
                        id="title"
                        placeholder="Titre de votre entrée"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="content">Contenu</Label>
                      <Textarea
                        id="content"
                        placeholder="Écrivez vos pensées ici..."
                        className="min-h-[200px]"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="privacy" checked={isPrivate} onCheckedChange={handlePrivacyToggle} />
                      <Label htmlFor="privacy" className="flex items-center gap-2">
                        {isPrivate ? (
                          <>
                            <Lock className="h-4 w-4" />
                            Privé
                          </>
                        ) : (
                          <>
                            <Globe className="h-4 w-4" />
                            Public
                          </>
                        )}
                      </Label>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button type="button" variant="outline" onClick={handleCancel}>
                      Annuler
                    </Button>
                    <Button type="submit" className="bg-rose-500 hover:bg-rose-600" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <svg
                            className="mr-2 h-4 w-4 animate-spin"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Enregistrement...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Enregistrer
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </form>
            </TabsContent>
            <TabsContent value="story">
              <form onSubmit={handleSubmit}>
                <Card>
                  <CardHeader>
                    <CardTitle>Nouvelle histoire</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="story-title">Titre</Label>
                      <Input
                        id="story-title"
                        placeholder="Titre de votre histoire"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="story-content">Contenu</Label>
                      <Textarea
                        id="story-content"
                        placeholder="Racontez votre histoire ici..."
                        className="min-h-[300px]"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="story-privacy" checked={isPrivate} onCheckedChange={handlePrivacyToggle} />
                      <Label htmlFor="story-privacy" className="flex items-center gap-2">
                        {isPrivate ? (
                          <>
                            <Lock className="h-4 w-4" />
                            Privé
                          </>
                        ) : (
                          <>
                            <Globe className="h-4 w-4" />
                            Public
                          </>
                        )}
                      </Label>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button type="button" variant="outline" onClick={handleCancel}>
                      Annuler
                    </Button>
                    <Button type="submit" className="bg-rose-500 hover:bg-rose-600" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <svg
                            className="mr-2 h-4 w-4 animate-spin"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Publication...
                        </>
                      ) : (
                        "Publier"
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </form>
            </TabsContent>
            <TabsContent value="voice">
              <form onSubmit={handleSubmit}>
                <Card className="border-rose-100">
                  <CardHeader className="bg-gradient-to-r from-rose-50/50 to-white">
                    <CardTitle>Nouvelle note vocale</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="voice-title" className="text-rose-700">
                        Titre
                      </Label>
                      <Input
                        id="voice-title"
                        placeholder="Titre de votre note vocale"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        className="border-rose-100 focus-visible:ring-rose-400"
                      />
                    </div>

                    <AudioRecorder onRecordingComplete={handleRecordingComplete} />

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="voice-privacy"
                        checked={isPrivate}
                        onCheckedChange={handlePrivacyToggle}
                        className="data-[state=checked]:bg-rose-500"
                      />
                      <Label htmlFor="voice-privacy" className="flex items-center gap-2">
                        {isPrivate ? (
                          <>
                            <Lock className="h-4 w-4 text-rose-500" />
                            <span className="font-medium">Privé</span>
                          </>
                        ) : (
                          <>
                            <Globe className="h-4 w-4 text-rose-500" />
                            <span className="font-medium">Public</span>
                          </>
                        )}
                      </Label>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between bg-gradient-to-r from-white to-rose-50/50">
                    <Button type="button" variant="outline" onClick={handleCancel} className="border-rose-200">
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-sm"
                      disabled={isSubmitting || !audioBlob}
                    >
                      {isSubmitting ? (
                        <>
                          <svg
                            className="mr-2 h-4 w-4 animate-spin"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Enregistrement...
                        </>
                      ) : (
                        "Enregistrer"
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
