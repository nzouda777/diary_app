"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Share, Twitter, Facebook, Linkedin, Link, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

interface ShareButtonProps {
  contentId: string
  contentTitle: string
  contentUrl: string
  size?: "sm" | "md" | "lg"
  showLabel?: boolean
  className?: string
}

export function ShareButton({
  contentId,
  contentTitle,
  contentUrl,
  size = "md",
  showLabel = false,
  className = "",
}: ShareButtonProps) {
  const [isSharing, setIsSharing] = useState(false)
  const { isAuthenticated } = useAuth()
  const router = useRouter()

  const handleShare = async (platform: string) => {
    if (!isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Vous devez être connecté pour partager ce contenu",
        variant: "destructive",
      })
      router.push("/login?callbackUrl=" + encodeURIComponent(window.location.href))
      return
    }

    setIsSharing(true)

    try {
      // Simuler un appel API
      await new Promise((resolve) => setTimeout(resolve, 500))

      let shareUrl = ""
      const encodedUrl = encodeURIComponent(contentUrl)
      const encodedTitle = encodeURIComponent(contentTitle)

      switch (platform) {
        case "twitter":
          shareUrl = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`
          break
        case "facebook":
          shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
          break
        case "linkedin":
          shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
          break
        case "copy":
          await navigator.clipboard.writeText(contentUrl)
          toast({
            title: "Lien copié",
            description: "Le lien a été copié dans le presse-papier",
            variant: "default",
          })
          setIsSharing(false)
          return
      }

      if (shareUrl) {
        window.open(shareUrl, "_blank", "noopener,noreferrer")
      }

      toast({
        title: "Contenu partagé",
        description: `Le contenu a été partagé sur ${
          platform === "twitter" ? "Twitter" : platform === "facebook" ? "Facebook" : "LinkedIn"
        }`,
        variant: "default",
      })
    } catch (error) {
      console.error("Erreur lors du partage:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors du partage du contenu",
        variant: "destructive",
      })
    } finally {
      setIsSharing(false)
    }
  }

  const sizeClasses = {
    sm: "h-8 px-2",
    md: "h-9 px-3",
    lg: "h-10 px-4",
  }

  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={`${sizeClasses[size]} ${className} text-gray-500 hover:text-gray-700`}
          disabled={isSharing}
        >
          {isSharing ? (
            <Loader2 className={`${iconSizes[size]} animate-spin`} />
          ) : (
            <Share className={iconSizes[size]} />
          )}
          {showLabel && <span className="ml-2">Partager</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleShare("twitter")}>
          <Twitter className="mr-2 h-4 w-4 text-[#1DA1F2]" />
          <span>Twitter</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleShare("facebook")}>
          <Facebook className="mr-2 h-4 w-4 text-[#4267B2]" />
          <span>Facebook</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleShare("linkedin")}>
          <Linkedin className="mr-2 h-4 w-4 text-[#0077B5]" />
          <span>LinkedIn</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleShare("copy")}>
          <Link className="mr-2 h-4 w-4" />
          <span>Copier le lien</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
