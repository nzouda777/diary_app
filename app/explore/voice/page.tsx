"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Book, Heart, MessageSquare, Search, Mic } from "lucide-react"
import { Input } from "@/components/ui/input"
import { AudioPlayer } from "@/components/audio-player"

export default function ExploreVoice() {
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({})

  const toggleExpand = (id: string) => {
    setExpandedNotes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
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
        <div className="container">
          <div className="mb-6 space-y-4">
            <div className="flex items-center gap-4">
              <Link href="/explore">
                <Button variant="ghost" size="sm">
                  Retour à l'exploration
                </Button>
              </Link>
              <h1 className="text-2xl font-bold tracking-tight">Explorer les notes vocales</h1>
            </div>
            <div className="relative max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Rechercher des notes vocales..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <PublicVoiceNote
              id="voice1"
              title="Réflexions matinales"
              author="Pierre Moreau"
              date="12 mai 2025"
              duration="3:15"
              likes={12}
              comments={3}
              audioUrl="/placeholder-audio.mp3"
              isExpanded={expandedNotes["voice1"] || false}
              onToggleExpand={() => toggleExpand("voice1")}
            />

            <PublicVoiceNote
              id="voice2"
              title="Idées pour mon prochain livre"
              author="Émilie Rousseau"
              date="9 mai 2025"
              duration="5:42"
              likes={28}
              comments={7}
              audioUrl="/placeholder-audio.mp3"
              isExpanded={expandedNotes["voice2"] || false}
              onToggleExpand={() => toggleExpand("voice2")}
            />

            <PublicVoiceNote
              id="voice3"
              title="Méditation guidée"
              author="Sophie Martin"
              date="7 mai 2025"
              duration="8:20"
              likes={45}
              comments={12}
              audioUrl="/placeholder-audio.mp3"
              isExpanded={expandedNotes["voice3"] || false}
              onToggleExpand={() => toggleExpand("voice3")}
            />

            <PublicVoiceNote
              id="voice4"
              title="Critique de film"
              author="Thomas Dubois"
              date="5 mai 2025"
              duration="4:30"
              likes={18}
              comments={6}
              audioUrl="/placeholder-audio.mp3"
              isExpanded={expandedNotes["voice4"] || false}
              onToggleExpand={() => toggleExpand("voice4")}
            />

            <PublicVoiceNote
              id="voice5"
              title="Conseils de productivité"
              author="Julie Leroy"
              date="3 mai 2025"
              duration="6:15"
              likes={32}
              comments={9}
              audioUrl="/placeholder-audio.mp3"
              isExpanded={expandedNotes["voice5"] || false}
              onToggleExpand={() => toggleExpand("voice5")}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

interface PublicVoiceNoteProps {
  id: string
  title: string
  author: string
  date: string
  duration: string
  likes: number
  comments: number
  audioUrl: string
  isExpanded: boolean
  onToggleExpand: () => void
}

function PublicVoiceNote({
  id,
  title,
  author,
  date,
  duration,
  likes,
  comments,
  audioUrl,
  isExpanded,
  onToggleExpand,
}: PublicVoiceNoteProps) {
  const [isLiked, setIsLiked] = useState(false)

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsLiked(!isLiked)
  }

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-md">
      <CardHeader className="pb-2 bg-gradient-to-r from-rose-50 to-white">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Avatar className="h-6 w-6 border border-rose-100">
            <AvatarImage src="/placeholder.svg?height=24&width=24" alt={author} />
            <AvatarFallback className="bg-rose-100 text-rose-500">{author.charAt(0)}</AvatarFallback>
          </Avatar>
          <span className="font-medium text-gray-700">{author}</span>
          <span>•</span>
          <span>{date}</span>
          <span>•</span>
          <span className="flex items-center gap-1 font-medium text-rose-500">
            <Mic className="h-3 w-3" />
            {duration}
          </span>
        </div>
      </CardHeader>
      <CardContent className={`transition-all duration-300 ${isExpanded ? "pb-4 pt-4" : "p-0"}`}>
        {isExpanded ? (
          <div className="rounded-md bg-rose-50/50 p-4">
            <AudioPlayer src={audioUrl} showVisualizer={true} visualizerType="circle" />
          </div>
        ) : (
          <div
            className="flex items-center justify-center h-20 bg-gradient-to-r from-gray-50 to-white cursor-pointer transition-all duration-300 hover:bg-rose-50/30"
            onClick={onToggleExpand}
          >
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full bg-rose-100 text-rose-500 hover:bg-rose-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </Button>
              <div className="w-32 h-2 overflow-hidden rounded-full bg-gray-200">
                <div className="h-full w-1/3 bg-gradient-to-r from-rose-400 to-rose-500" />
              </div>
              <span className="text-sm font-medium text-gray-600">{duration}</span>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between bg-gradient-to-r from-white to-rose-50/30">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className={`group h-8 w-8 p-0 ${isLiked ? "text-rose-500" : "text-gray-400 hover:text-rose-400"}`}
            onClick={handleLike}
          >
            <Heart
              className={`h-5 w-5 transition-all duration-300 ${isLiked ? "fill-rose-500 text-rose-500 scale-110" : "group-hover:scale-110"}`}
            />
            <span className={`ml-1 text-xs ${isLiked ? "font-medium text-rose-500" : "text-gray-500"}`}>
              {isLiked ? likes + 1 : likes}
            </span>
          </Button>
          <div className="flex items-center gap-1">
            <MessageSquare className="h-4 w-4 text-rose-400" />
            <span className="text-xs font-medium text-gray-600">{comments}</span>
          </div>
        </div>
        <Button
          variant={isExpanded ? "outline" : "ghost"}
          size="sm"
          className={`${isExpanded ? "border-rose-200 text-rose-500 hover:bg-rose-50" : "hover:text-rose-500"}`}
          onClick={onToggleExpand}
        >
          {isExpanded ? "Réduire" : "Écouter"}
        </Button>
      </CardFooter>
    </Card>
  )
}
