import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Book, ArrowLeft, Lock, Globe } from "lucide-react"
import { LikeButton } from "@/components/social/like-button"
import { CommentSection } from "@/components/social/comment-section"
import { formatDate, getInitials, getContentTypeLabel } from "@/lib/utils"
import testData from "@/lib/data.json"

export default function ContentPage({ params }: { params: { id: string } }) {
  // Trouver le contenu correspondant à l'ID
  const content = testData.contents.find((c) => c.id === params.id)

  // Trouver les commentaires associés à ce contenu
  const comments = testData.comments.filter((c) => c.contentId === params.id)

  // Si le contenu n'existe pas, afficher un message d'erreur
  if (!content) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-2xl font-bold">Contenu non trouvé</h1>
        <Button asChild className="mt-4">
          <Link href="/dashboard">Retour au tableau de bord</Link>
        </Button>
      </div>
    )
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
        <div className="container max-w-4xl">
          <div className="mb-6">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour
              </Link>
            </Button>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={content.user.image || "/placeholder.svg"} alt={content.user.name || ""} />
                  <AvatarFallback>{getInitials(content.user.name || "")}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium text-lg">{content.user.name}</div>
                  <div className="text-sm text-gray-500">{formatDate(content.createdAt)}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {content.isPrivate ? (
                  <Badge variant="outline" className="bg-gray-100">
                    <Lock className="mr-1 h-3 w-3" />
                    Privé
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-green-100">
                    <Globe className="mr-1 h-3 w-3" />
                    Public
                  </Badge>
                )}
                <Badge variant="outline">{getContentTypeLabel(content.type)}</Badge>
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-bold mb-4">{content.title}</h1>

              {content.content && (
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">{content.content}</p>
                </div>
              )}

              {content.audioUrl && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-lg font-medium mb-2">Enregistrement audio</h3>
                  <audio controls className="w-full">
                    <source src={content.audioUrl} type="audio/mpeg" />
                    Votre navigateur ne supporte pas l'élément audio.
                  </audio>
                </div>
              )}

              {content.tags && content.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-1">
                  {content.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="bg-rose-50 text-rose-700 hover:bg-rose-100">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-b py-4">
              <div className="flex items-center space-x-4">
                <LikeButton contentId={content.id} initialLiked={false} initialCount={content.likesCount} />
                <div className="text-sm text-gray-500">{content.commentsCount} commentaires</div>
              </div>
              <Button variant="outline" size="sm" className="text-rose-500 hover:bg-rose-50">
                Partager
              </Button>
            </div>

            <CommentSection contentId={content.id} initialComments={comments} initialCount={content.commentsCount} />
          </div>
        </div>
      </main>
    </div>
  )
}
