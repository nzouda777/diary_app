"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Book, Mic, Plus, Lock, Globe, MoreHorizontal, Heart, MessageSquare } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { AudioPlayer } from "@/components/audio-player"

export default function VoiceNotes() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b bg-background px-6 py-3">
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <Book className="h-6 w-6 text-rose-500" />
            <span>MonJournal</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard/new?type=voice">
              <Button size="sm" className="bg-rose-500 hover:bg-rose-600">
                <Plus className="mr-2 h-4 w-4" />
                Nouvelle note vocale
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/placeholder.svg?height=32&width=32" alt="@user" />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Link href="/dashboard/profile" className="flex w-full">
                    Mon profil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link href="/dashboard/settings" className="flex w-full">
                    Paramètres
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link href="/logout" className="flex w-full">
                    Déconnexion
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="flex-1 py-6">
        <div className="container grid gap-6 md:grid-cols-[250px_1fr] lg:grid-cols-[300px_1fr]">
          <div className="hidden md:block">
            <nav className="grid gap-2">
              <Link href="/dashboard">
                <Button variant="ghost" className="w-full justify-start">
                  <Book className="mr-2 h-4 w-4" />
                  Tableau de bord
                </Button>
              </Link>
              <Link href="/dashboard/journal">
                <Button variant="ghost" className="w-full justify-start">
                  <Book className="mr-2 h-4 w-4" />
                  Mes journaux
                </Button>
              </Link>
              <Link href="/dashboard/stories">
                <Button variant="ghost" className="w-full justify-start">
                  <Book className="mr-2 h-4 w-4" />
                  Mes histoires
                </Button>
              </Link>
              <Link href="/dashboard/voice">
                <Button variant="ghost" className="w-full justify-start bg-rose-50 text-rose-500">
                  <Mic className="mr-2 h-4 w-4" />
                  Mes notes vocales
                </Button>
              </Link>
              <Link href="/explore">
                <Button variant="ghost" className="w-full justify-start">
                  <Globe className="mr-2 h-4 w-4" />
                  Explorer
                </Button>
              </Link>
            </nav>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold tracking-tight">Mes notes vocales</h1>
              <div className="md:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Menu
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Link href="/dashboard" className="flex w-full">
                        Tableau de bord
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Link href="/dashboard/journal" className="flex w-full">
                        Mes journaux
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Link href="/dashboard/stories" className="flex w-full">
                        Mes histoires
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Link href="/dashboard/voice" className="flex w-full">
                        Mes notes vocales
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Link href="/explore" className="flex w-full">
                        Explorer
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Link href="/dashboard/new?type=voice" className="block">
                <Card className="h-full border-dashed">
                  <CardContent className="flex h-full flex-col items-center justify-center p-6">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-100">
                      <Plus className="h-10 w-10 text-rose-500" />
                    </div>
                    <h3 className="mt-4 text-xl font-medium">Nouvelle note vocale</h3>
                    <p className="mt-2 text-center text-sm text-gray-500">Enregistrez vos pensées en audio</p>
                  </CardContent>
                </Card>
              </Link>

              <VoiceNoteCard
                title="Idées pour mon projet"
                date="12 mai 2025"
                duration="2:45"
                isPrivate={true}
                audioUrl="/placeholder-audio.mp3"
              />

              <VoiceNoteCard
                title="Réflexions sur mon voyage"
                date="8 mai 2025"
                duration="4:12"
                isPrivate={false}
                audioUrl="/placeholder-audio.mp3"
                likes={5}
                comments={2}
              />

              <VoiceNoteCard
                title="Notes de réunion"
                date="3 mai 2025"
                duration="8:30"
                isPrivate={true}
                audioUrl="/placeholder-audio.mp3"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

function VoiceNoteCard({ title, date, duration, isPrivate, audioUrl, likes = 0, comments = 0 }) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-md">
      <CardHeader className="pb-2 bg-gradient-to-r from-rose-50 to-white">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <div className="flex items-center gap-2">
            {isPrivate ? (
              <div className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs">
                <Lock className="h-3 w-3 text-gray-500" />
                <span>Privé</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs">
                <Globe className="h-3 w-3 text-rose-500" />
                <span>Public</span>
              </div>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Modifier</DropdownMenuItem>
                <DropdownMenuItem>Supprimer</DropdownMenuItem>
                <DropdownMenuItem>{isPrivate ? "Rendre public" : "Rendre privé"}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">{date}</div>
          <div className="flex items-center gap-1 text-sm font-medium text-rose-500">
            <Mic className="h-3 w-3" />
            {duration}
          </div>
        </div>
      </CardHeader>
      <CardContent className={`transition-all duration-300 ${isExpanded ? "pb-4 pt-4" : "p-0"}`}>
        {isExpanded ? (
          <div className="rounded-md bg-rose-50/50 p-4">
            <AudioPlayer src={audioUrl} showVisualizer={true} visualizerType="bars" />
          </div>
        ) : (
          <div
            className="flex items-center justify-center h-20 bg-gradient-to-r from-gray-50 to-white cursor-pointer transition-all duration-300 hover:bg-rose-50/30"
            onClick={() => setIsExpanded(true)}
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
        {!isPrivate && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Heart className="h-4 w-4 text-rose-400" />
              <span className="text-xs font-medium text-gray-600">{likes}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageSquare className="h-4 w-4 text-rose-400" />
              <span className="text-xs font-medium text-gray-600">{comments}</span>
            </div>
          </div>
        )}
        <Button
          variant={isExpanded ? "outline" : "ghost"}
          size="sm"
          className={`${isPrivate ? "ml-auto" : ""} ${isExpanded ? "border-rose-200 text-rose-500 hover:bg-rose-50" : "hover:text-rose-500"}`}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Réduire" : "Écouter"}
        </Button>
      </CardFooter>
    </Card>
  )
}
