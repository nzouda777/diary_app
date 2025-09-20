"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Book, ArrowLeft, Heart, MessageSquare, Send } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { AudioPlayer } from "@/components/audio-player"

export default function VoiceNotePage() {
  const params = useParams()
  const id = params.id as string

  const [isLiked, setIsLiked] = useState(false)
  const [comment, setComment] = useState("")
  const [comments, setComments] = useState([
    {
      id: "1",
      author: "Sophie Martin",
      avatar: "/placeholder.svg?height=40&width=40",
      content: "Merci pour ce partage ! Tes réflexions sont très inspirantes.",
      date: "Il y a 2 jours",
    },
    {
      id: "2",
      author: "Thomas Dubois",
      avatar: "/placeholder.svg?height=40&width=40",
      content: "J'ai beaucoup apprécié ton point de vue sur ce sujet. As-tu d'autres enregistrements similaires ?",
      date: "Il y a 1 jour",
    },
  ])

  const handleLike = () => {
    setIsLiked(!isLiked)
  }

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()

    if (!comment.trim()) return

    const newComment = {
      id: `comment-${Date.now()}`,
      author: "Vous",
      avatar: "/placeholder.svg?height=40&width=40",
      content: comment,
      date: "À l'instant",
    }

    setComments([...comments, newComment])
    setComment("")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background px-6 py-3">
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Book className="h-6 w-6 text-rose-500" />
            <span>MonJournal</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost">Tableau de bord</Button>
            </Link>
            <Link href="/dashboard/new?type=voice">
              <Button className="bg-rose-500 hover:bg-rose-600">Nouvelle note vocale</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 py-6">
        <div className="container max-w-4xl">
          <div className="mb-6 flex items-center">
            <Link href="/explore/voice">
              <Button variant="ghost" size="sm" className="mr-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour
              </Button>
            </Link>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">Réflexions matinales</CardTitle>
                  <div className="mt-2 flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Pierre Moreau" />
                      <AvatarFallback>PM</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium">Pierre Moreau</div>
                      <div className="text-xs text-gray-500">12 mai 2025 • 3:15</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Button variant="ghost" size="sm" className="flex items-center gap-1" onClick={handleLike}>
                    <Heart className={`h-4 w-4 ${isLiked ? "fill-rose-500 text-rose-500" : ""}`} />
                    <span>{isLiked ? 13 : 12}</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="flex items-center gap-1">
                    <MessageSquare className="h-4 w-4" />
                    <span>{comments.length}</span>
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="rounded-lg bg-gradient-to-r from-rose-50 to-white p-6 shadow-sm border border-rose-100">
                <AudioPlayer src="/placeholder-audio.mp3" showVisualizer={true} visualizerType="wave" />
              </div>
              <div className="mt-6 rounded-lg border border-rose-50 bg-white p-4 text-gray-700">
                <p className="leading-relaxed">
                  Dans cette note vocale, je partage mes réflexions matinales sur l'importance de prendre du temps pour
                  soi et comment cela peut améliorer notre productivité et notre bien-être général.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <h2 className="text-xl font-bold text-rose-700">Commentaires ({comments.length})</h2>

            <Card className="border-rose-100">
              <CardContent className="pt-6">
                <form onSubmit={handleSubmitComment}>
                  <div className="flex items-start gap-4">
                    <Avatar className="h-10 w-10 border border-rose-100">
                      <AvatarImage src="/placeholder.svg?height=40&width=40" alt="Vous" />
                      <AvatarFallback className="bg-rose-100 text-rose-500">V</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Ajouter un commentaire..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="mb-2 min-h-[80px] border-rose-100 focus-visible:ring-rose-400"
                      />
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-sm"
                          disabled={!comment.trim()}
                        >
                          <Send className="mr-2 h-4 w-4" />
                          Commenter
                        </Button>
                      </div>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {comments.map((comment) => (
                <Card key={comment.id} className="border-rose-50 hover:border-rose-100 transition-all duration-300">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-10 w-10 border border-rose-100">
                        <AvatarImage src={comment.avatar || "/placeholder.svg"} alt={comment.author} />
                        <AvatarFallback className="bg-rose-100 text-rose-500">
                          {comment.author.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-rose-700">{comment.author}</div>
                          <div className="text-xs text-gray-500">{comment.date}</div>
                        </div>
                        <div className="mt-2 text-gray-700 leading-relaxed">{comment.content}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
