"use client"

import type React from "react"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Send } from "lucide-react"
import { formatTimeAgo, getInitials } from "@/lib/utils"
import type { Comment } from "@/lib/types"

interface CommentSectionProps {
  contentId: string
  initialComments?: Comment[]
  className?: string
}

export function CommentSection({ contentId, initialComments = [], className = "" }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [commentText, setCommentText] = useState("")

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return

    // Créer un nouveau commentaire avec les données simulées
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      text: commentText,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: "user1",
      contentId,
      user: {
        id: "user1",
        name: "Vous",
        username: "vous",
        image: "/placeholder.svg?height=40&width=40",
      },
    }

    // Ajouter le commentaire à la liste
    setComments([newComment, ...comments])
    setCommentText("")
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <h2 className="text-xl font-bold text-rose-700">Commentaires ({comments.length})</h2>

      <Card className="border-rose-100">
        <form onSubmit={handleSubmitComment} className="p-4">
          <div className="flex items-start gap-4">
            <Avatar className="h-10 w-10 border border-rose-100">
              <AvatarImage src="/placeholder.svg?height=40&width=40" alt="Vous" />
              <AvatarFallback className="bg-rose-100 text-rose-500">VO</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Textarea
                placeholder="Ajouter un commentaire..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="mb-2 min-h-[80px] border-rose-100 focus-visible:ring-rose-400"
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-sm"
                  disabled={!commentText.trim()}
                >
                  <Send className="mr-2 h-4 w-4" />
                  Commenter
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Card>

      <div className="space-y-4">
        {comments.map((comment) => (
          <Card key={comment.id} className="border-rose-50 hover:border-rose-100 transition-all duration-300">
            <div className="p-4">
              <div className="flex items-start gap-4">
                <Avatar className="h-10 w-10 border border-rose-100">
                  <AvatarImage src={comment.user.image || "/placeholder.svg"} alt={comment.user.name || ""} />
                  <AvatarFallback className="bg-rose-100 text-rose-500">
                    {getInitials(comment.user.name || "")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-rose-700">{comment.user.name}</div>
                    <div className="text-xs text-gray-500">{formatTimeAgo(comment.createdAt)}</div>
                  </div>
                  <div className="mt-2 text-gray-700 leading-relaxed whitespace-pre-wrap">{comment.text}</div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
