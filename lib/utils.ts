import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
}

export function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return "à l'instant"
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `il y a ${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""}`
  }

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `il y a ${diffInHours} heure${diffInHours > 1 ? "s" : ""}`
  }

  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 30) {
    return `il y a ${diffInDays} jour${diffInDays > 1 ? "s" : ""}`
  }

  const diffInMonths = Math.floor(diffInDays / 30)
  if (diffInMonths < 12) {
    return `il y a ${diffInMonths} mois`
  }

  const diffInYears = Math.floor(diffInMonths / 12)
  return `il y a ${diffInYears} an${diffInYears > 1 ? "s" : ""}`
}

export function getInitials(name: string): string {
  if (!name) return ""
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2)
}

export function truncateText(text: string, maxLength: number): string {
  if (!text) return ""
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + "..."
}

export function getContentTypeLabel(type: string): string {
  switch (type) {
    case "JOURNAL":
      return "Journal"
    case "STORY":
      return "Histoire"
    case "VOICE":
      return "Audio"
    default:
      return type
  }
}

export function getRoleLabel(role: string): string {
  switch (role) {
    case "USER":
      return "Utilisateur"
    case "ADMIN":
      return "Administrateur"
    case "SUPER_ADMIN":
      return "Super Admin"
    default:
      return role
  }
}

export function getRoleColor(role: string): string {
  switch (role) {
    case "USER":
      return "bg-blue-100 text-blue-800"
    case "ADMIN":
      return "bg-purple-100 text-purple-800"
    case "SUPER_ADMIN":
      return "bg-rose-100 text-rose-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export function getActivityTypeLabel(type: string): string {
  switch (type) {
    case "CREATE":
      return "Création"
    case "UPDATE":
      return "Modification"
    case "DELETE":
      return "Suppression"
    case "LOGIN":
      return "Connexion"
    case "LOGOUT":
      return "Déconnexion"
    case "LIKE":
      return "Like"
    case "COMMENT":
      return "Commentaire"
    case "SHARE":
      return "Partage"
    default:
      return type
  }
}

export function getActivityTypeColor(type: string): string {
  switch (type) {
    case "CREATE":
      return "bg-green-100 text-green-800"
    case "UPDATE":
      return "bg-blue-100 text-blue-800"
    case "DELETE":
      return "bg-red-100 text-red-800"
    case "LOGIN":
      return "bg-purple-100 text-purple-800"
    case "LOGOUT":
      return "bg-gray-100 text-gray-800"
    case "LIKE":
      return "bg-rose-100 text-rose-800"
    case "COMMENT":
      return "bg-amber-100 text-amber-800"
    case "SHARE":
      return "bg-indigo-100 text-indigo-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}
