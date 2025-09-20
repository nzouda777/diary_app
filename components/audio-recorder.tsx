"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useAudioRecorder } from "@/hooks/use-audio-recorder"
import { Mic, Square, Pause, Play, Trash2, Wand2 } from "lucide-react"
import { AudioPlayer } from "@/components/audio-player"
import { AudioVisualizer } from "@/components/audio-visualizer"
import { AudioEffectsPanel } from "@/components/audio-effects-panel"

interface AudioRecorderProps {
  onRecordingComplete?: (blob: Blob, url: string) => void
  className?: string
}

export function AudioRecorder({ onRecordingComplete, className = "" }: AudioRecorderProps) {
  const [visualizerActive, setVisualizerActive] = useState(false)
  const [showEffectsPanel, setShowEffectsPanel] = useState(false)
  const {
    isRecording,
    isPaused,
    recordingTime,
    audioBlob,
    audioUrl,
    mediaStream,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
  } = useAudioRecorder()

  // Formater le temps d'enregistrement (secondes -> MM:SS)
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  // Gérer la fin de l'enregistrement
  const handleStopRecording = () => {
    stopRecording()
    setVisualizerActive(false)
  }

  // Gérer le début de l'enregistrement
  const handleStartRecording = async () => {
    await startRecording()
    setVisualizerActive(true)
  }

  // Gérer la réinitialisation
  const handleReset = () => {
    resetRecording()
    setVisualizerActive(false)
    setShowEffectsPanel(false)
  }

  // Gérer l'application des effets
  const handleApplyEffects = () => {
    if (audioBlob) {
      setShowEffectsPanel(true)
    }
  }

  // Gérer la sauvegarde après application des effets
  const handleSaveWithEffects = (processedBlob: Blob) => {
    if (onRecordingComplete) {
      // Créer une nouvelle URL pour le blob traité
      const processedUrl = URL.createObjectURL(processedBlob)
      onRecordingComplete(processedBlob, processedUrl)
    }
    setShowEffectsPanel(false)
  }

  // Annuler l'application des effets
  const handleCancelEffects = () => {
    setShowEffectsPanel(false)
  }

  return (
    <div className={`rounded-lg border border-rose-100 bg-rose-50/30 p-6 shadow-sm ${className}`}>
      {!audioUrl ? (
        <div className="space-y-6">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-rose-200 shadow-md">
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-20 w-20 rounded-full transition-all duration-300 ${
                    isRecording && !isPaused
                      ? "bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-lg"
                      : "bg-white hover:bg-rose-100"
                  }`}
                  onClick={isRecording ? (isPaused ? resumeRecording : pauseRecording) : handleStartRecording}
                >
                  {isRecording && !isPaused ? (
                    <Pause className="h-10 w-10" />
                  ) : isPaused ? (
                    <Play className="h-10 w-10" />
                  ) : (
                    <Mic className="h-10 w-10" />
                  )}
                </Button>
              </div>

              {visualizerActive && (
                <div className="absolute -inset-4 flex items-center justify-center">
                  <div className="absolute h-32 w-32 animate-pulse rounded-full border-4 border-rose-200 opacity-75" />
                  <div
                    className="absolute h-36 w-36 animate-pulse rounded-full border-4 border-rose-100 opacity-50"
                    style={{ animationDelay: "300ms" }}
                  />
                  <div
                    className="absolute h-40 w-40 animate-pulse rounded-full border-4 border-rose-50 opacity-30"
                    style={{ animationDelay: "600ms" }}
                  />
                </div>
              )}
            </div>

            <div className="text-center">
              {isRecording ? (
                <div className="space-y-2">
                  <div className={`text-xl font-medium ${isPaused ? "text-gray-500" : "text-rose-500"}`}>
                    {isPaused ? "Enregistrement en pause" : "Enregistrement en cours..."}
                  </div>
                  <div className="text-lg font-bold text-rose-600">{formatTime(recordingTime)}</div>
                </div>
              ) : (
                <div className="text-sm text-gray-600">Cliquez sur le microphone pour commencer l'enregistrement</div>
              )}
            </div>
          </div>

          {isRecording && (
            <>
              <div className="mx-auto max-w-md overflow-hidden rounded-lg border border-rose-100 bg-white shadow-sm">
                <AudioVisualizer
                  mediaStream={mediaStream}
                  isRecording={isRecording}
                  isPaused={isPaused}
                  visualizationType="bars"
                  height={80}
                />
              </div>

              <div className="flex justify-center space-x-3">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-rose-200 text-rose-500 hover:bg-rose-50"
                  onClick={handleReset}
                >
                  <Trash2 className="mr-2 h-5 w-5" />
                  Annuler
                </Button>

                <Button
                  variant="default"
                  size="lg"
                  className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-md"
                  onClick={handleStopRecording}
                >
                  <Square className="mr-2 h-5 w-5" />
                  Terminer
                </Button>
              </div>
            </>
          )}
        </div>
      ) : showEffectsPanel ? (
        <AudioEffectsPanel audioBlob={audioBlob!} onSave={handleSaveWithEffects} onCancel={handleCancelEffects} />
      ) : (
        <div className="space-y-6">
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <div className="mb-2 text-center">
              <h3 className="text-lg font-medium text-rose-600">Votre enregistrement</h3>
            </div>
            <AudioPlayer src={audioUrl} showVisualizer={true} />
          </div>

          <div className="flex justify-center space-x-3">
            <Button variant="outline" size="lg" onClick={handleReset}>
              <Trash2 className="mr-2 h-5 w-5" />
              Supprimer
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={handleApplyEffects}
              className="border-rose-200 text-rose-600 hover:bg-rose-50"
            >
              <Wand2 className="mr-2 h-5 w-5" />
              Appliquer des effets
            </Button>

            {onRecordingComplete && (
              <Button
                variant="default"
                size="lg"
                className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-md"
                onClick={() => {
                  if (audioBlob && audioUrl && onRecordingComplete) {
                    onRecordingComplete(audioBlob, audioUrl)
                  }
                }}
              >
                Utiliser cet enregistrement
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
