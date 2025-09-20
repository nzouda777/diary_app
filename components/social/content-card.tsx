"use client"

import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { LikeButton } from "@/components/social/like-button"
import { MessageSquare, Lock, Volume2 } from "lucide-react"
import { formatDate, getInitials, truncateText } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { Content } from "@/lib/types"

interface ContentCardProps {
  content: Content
  showActions?: boolean
  showPreview?: boolean
  className?: string
}

export function ContentCard({ content, showActions = true, showPreview = true, className = "" }: ContentCardProps) {
  // Déterminer si l'utilisateur a aimé le contenu (pour la démo, on utilise une logique aléatoire)
  const hasLiked = Math.random() > 0.5

  return (
    <Card className={`overflow-hidden hover:shadow-md transition-shadow ${className}`}>
      <CardHeader className="p-4 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={content.user.image || "/placeholder.svg"} alt={content.user.name || ""} />
              <AvatarFallback>{getInitials(content.user.name || "")}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{content.user.name}</div>
              <div className="text-xs text-gray-500">{formatDate(content.createdAt)}</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {content.isPrivate && (
              <Badge variant="outline" className="bg-gray-100">
                <Lock className="mr-1 h-3 w-3" />
                Privé
              </Badge>
            )}
            <Badge variant="outline">
              {content.type === "JOURNAL" ? "Journal" : content.type === "STORY" ? "Histoire" : "Audio"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <Link href={`/content/${content.id}`} className="block">
          <h3 className="text-lg font-semibold mb-2 hover:text-rose-600 transition-colors">{content.title}</h3>
          {content.content && showPreview && <p className="text-gray-700">{truncateText(content.content, 150)}</p>}
          {content.audioUrl && (
            <div className="mt-3 flex items-center text-rose-600">
              <Volume2 className="h-5 w-5 mr-2" />
              <span>Écouter l'enregistrement audio</span>
            </div>
          )}
        </Link>
        {content.tags && content.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {content.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="bg-rose-50 text-rose-700 hover:bg-rose-100">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
      {showActions && (
        <CardFooter className="p-4 pt-0 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <LikeButton contentId={content.id} initialLiked={hasLiked} initialCount={content.likesCount} size="sm" />
            <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700" asChild>
              <Link href={`/content/${content.id}#comments`}>
                <MessageSquare className="h-4 w-4 mr-1" />
                <span className="text-xs">{content.commentsCount}</span>
              </Link>
            </Button>
          </div>
          <Button variant="outline" size="sm" className="text-rose-500 hover:bg-rose-50" asChild>
            <Link href={`/content/${content.id}`}>Voir plus</Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
