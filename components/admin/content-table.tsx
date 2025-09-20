"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "@/hooks/use-toast"
import { formatDate, getInitials, getContentTypeLabel } from "@/lib/utils"
import type { Content } from "@/lib/types"
import { MoreHorizontal, Search, Edit, Trash2, Eye, Lock, Globe } from "lucide-react"

interface ContentTableProps {
  contents: Content[]
}

export function ContentTable({ contents: initialContents }: ContentTableProps) {
  const [contents, setContents] = useState<Content[]>(initialContents)
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  const filteredContents = contents.filter(
    (content) =>
      content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      content.user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (content.content && content.content.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const handleDeleteContent = async (contentId: string, contentTitle: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le contenu "${contentTitle}" ?`)) {
      return
    }

    try {
      // Simuler un appel API
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Mettre à jour l'état local
      setContents(contents.filter((content) => content.id !== contentId))

      toast({
        title: "Contenu supprimé",
        description: `Le contenu "${contentTitle}" a été supprimé avec succès`,
        variant: "default",
      })
    } catch (error) {
      console.error("Erreur lors de la suppression du contenu:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression du contenu",
        variant: "destructive",
      })
    }
  }

  const handleToggleVisibility = async (contentId: string, isPrivate: boolean) => {
    try {
      // Simuler un appel API
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Mettre à jour l'état local
      setContents(
        contents.map((content) => (content.id === contentId ? { ...content, isPrivate: !isPrivate } : content)),
      )

      toast({
        title: "Visibilité modifiée",
        description: `Le contenu est maintenant ${!isPrivate ? "privé" : "public"}`,
        variant: "default",
      })
    } catch (error) {
      console.error("Erreur lors de la modification de la visibilité:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la modification de la visibilité",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            type="search"
            placeholder="Rechercher des contenus..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titre</TableHead>
              <TableHead>Auteur</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Visibilité</TableHead>
              <TableHead>Date de création</TableHead>
              <TableHead>Interactions</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredContents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  Aucun contenu trouvé
                </TableCell>
              </TableRow>
            ) : (
              filteredContents.map((content) => (
                <TableRow key={content.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">{content.title}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={content.user.image || "/placeholder.svg"} alt={content.user.name || ""} />
                        <AvatarFallback>{getInitials(content.user.name || "")}</AvatarFallback>
                      </Avatar>
                      <span>{content.user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{getContentTypeLabel(content.type)}</Badge>
                  </TableCell>
                  <TableCell>
                    {content.isPrivate ? (
                      <Badge variant="outline" className="bg-gray-100 text-gray-800">
                        <Lock className="mr-1 h-3 w-3" />
                        Privé
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        <Globe className="mr-1 h-3 w-3" />
                        Public
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(content.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">{content.likesCount} likes</span>
                      <span className="text-xs text-gray-500">•</span>
                      <span className="text-xs text-gray-500">{content.commentsCount} commentaires</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Ouvrir le menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/content/${content.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            Voir
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/content/${content.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Modifier
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleVisibility(content.id, content.isPrivate)}>
                          {content.isPrivate ? (
                            <>
                              <Globe className="mr-2 h-4 w-4" />
                              Rendre public
                            </>
                          ) : (
                            <>
                              <Lock className="mr-2 h-4 w-4" />
                              Rendre privé
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteContent(content.id, content.title)}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
