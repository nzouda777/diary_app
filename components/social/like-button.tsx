"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"

interface LikeButtonProps {
  contentId: string
  initialLiked?: boolean
  initialCount?: number
  size?: "sm" | "md" | "lg"
  showCount?: boolean
  className?: string
}

export function LikeButton({
  contentId,
  initialLiked = false,
  initialCount = 0,
  size = "md",
  showCount = true,
  className = "",
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)

  const handleLike = () => {
    setLiked(!liked)
    setCount(liked ? count - 1 : count + 1)
  }

  const sizeClasses = {
    sm: "h-8 w-8 p-0",
    md: "h-9 w-9 p-0",
    lg: "h-10 w-10 p-0",
  }

  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        className={`group ${sizeClasses[size]} ${liked ? "text-rose-500" : "text-gray-400 hover:text-rose-400"} ${className}`}
        onClick={handleLike}
      >
        <Heart
          className={`${iconSizes[size]} transition-all duration-300 ${
            liked ? "fill-rose-500 text-rose-500 scale-110" : "group-hover:scale-110"
          }`}
        />
      </Button>
      {showCount && <span className={`text-xs ${liked ? "font-medium text-rose-500" : "text-gray-500"}`}>{count}</span>}
    </div>
  )
}
