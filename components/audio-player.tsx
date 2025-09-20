"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Play, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react"
import { AudioVisualizer } from "@/components/audio-visualizer"

interface AudioPlayerProps {
  src: string
  className?: string
  showVisualizer?: boolean
  visualizerType?: "bars" | "wave" | "circle"
}

export function AudioPlayer({
  src,
  className = "",
  showVisualizer = false,
  visualizerType = "wave",
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Initialiser l'audio
  useEffect(() => {
    const audio = new Audio(src)
    audioRef.current = audio

    // Configurer les gestionnaires d'événements
    audio.addEventListener("loadedmetadata", () => {
      setDuration(audio.duration)
    })

    audio.addEventListener("ended", () => {
      setIsPlaying(false)
      setCurrentTime(0)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    })

    // Nettoyer les ressources lors du démontage
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      audio.pause()
      audio.src = ""
    }
  }, [src])

  // Gérer la lecture/pause
  const togglePlayPause = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    } else {
      audioRef.current.play()
      intervalRef.current = setInterval(() => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime)
        }
      }, 100)
    }

    setIsPlaying(!isPlaying)
  }

  // Gérer le changement de position
  const handleSeek = (value: number[]) => {
    if (!audioRef.current) return

    const newTime = value[0]
    audioRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  // Gérer le changement de volume
  const handleVolumeChange = (value: number[]) => {
    if (!audioRef.current) return

    const newVolume = value[0]
    audioRef.current.volume = newVolume
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
  }

  // Gérer le mute/unmute
  const toggleMute = () => {
    if (!audioRef.current) return

    if (isMuted) {
      audioRef.current.volume = volume || 1
      setIsMuted(false)
    } else {
      audioRef.current.volume = 0
      setIsMuted(true)
    }
  }

  // Réinitialiser la lecture
  const resetAudio = () => {
    if (!audioRef.current) return

    audioRef.current.currentTime = 0
    setCurrentTime(0)

    if (isPlaying) {
      audioRef.current.play()
    }
  }

  // Formater le temps (secondes -> MM:SS)
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  // Calculer le pourcentage de progression
  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className={`flex flex-col space-y-3 ${className}`}>
      {showVisualizer && (
        <div className="mb-2 overflow-hidden rounded-lg border border-rose-100">
          <AudioVisualizer audioElement={audioRef.current} visualizationType={visualizerType} height={100} />
        </div>
      )}

      <div className="flex items-center space-x-3">
        <Button
          variant="ghost"
          size="icon"
          className={`h-12 w-12 rounded-full transition-all duration-300 ${isPlaying ? "bg-rose-100 text-rose-600" : "hover:bg-rose-50 hover:text-rose-500"}`}
          onClick={togglePlayPause}
        >
          {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
        </Button>

        <div className="flex-1 space-y-1">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-rose-400 to-rose-500 transition-all duration-100"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <Slider
            value={[currentTime]}
            min={0}
            max={duration || 100}
            step={0.1}
            onValueChange={handleSeek}
            className="absolute left-0 top-0 cursor-pointer opacity-0"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 hover:bg-rose-50 hover:text-rose-500"
          onClick={resetAudio}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className={`h-8 w-8 ${isMuted ? "text-rose-500" : "hover:text-rose-500"}`}
            onClick={toggleMute}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>

          <div className="relative w-24">
            <div className="h-1.5 rounded-full bg-gray-200">
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-rose-400"
                style={{ width: `${isMuted ? 0 : volume * 100}%` }}
              />
            </div>
            <Slider
              value={[isMuted ? 0 : volume]}
              min={0}
              max={1}
              step={0.01}
              onValueChange={handleVolumeChange}
              className="absolute left-0 top-0 cursor-pointer opacity-0"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
