"use client"

import { useRef, useEffect, useState } from "react"

interface AudioVisualizerProps {
  audioElement?: HTMLAudioElement | null
  mediaStream?: MediaStream | null
  isRecording?: boolean
  isPaused?: boolean
  color?: string
  backgroundColor?: string
  barWidth?: number
  gap?: number
  height?: number
  className?: string
  visualizationType?: "bars" | "wave" | "circle"
}

export function AudioVisualizer({
  audioElement,
  mediaStream,
  isRecording = false,
  isPaused = false,
  color = "rgba(244, 63, 94, 0.8)", // rose-500
  backgroundColor = "rgba(255, 241, 242, 0.5)", // rose-50
  barWidth = 2,
  gap = 1,
  height = 100,
  className = "",
  visualizationType = "bars",
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  // Initialiser l'analyseur audio
  useEffect(() => {
    if (!canvasRef.current) return

    // Créer un contexte audio si nécessaire
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }

    // Créer un analyseur
    if (!analyserRef.current) {
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 1024
      analyserRef.current.smoothingTimeConstant = 0.8
    }

    // Connecter la source appropriée
    if (mediaStream && isRecording && !isPaused) {
      if (sourceRef.current) {
        sourceRef.current.disconnect()
        sourceRef.current = null
      }
      sourceRef.current = audioContextRef.current.createMediaStreamSource(mediaStream)
      sourceRef.current.connect(analyserRef.current)
      setIsInitialized(true)
    } else if (audioElement) {
      if (sourceRef.current) {
        sourceRef.current.disconnect()
        sourceRef.current = null
      }
      sourceRef.current = audioContextRef.current.createMediaElementSource(audioElement)
      sourceRef.current.connect(analyserRef.current)
      analyserRef.current.connect(audioContextRef.current.destination)
      setIsInitialized(true)
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      if (sourceRef.current) {
        sourceRef.current.disconnect()
      }
    }
  }, [mediaStream, audioElement, isRecording, isPaused])

  // Dessiner la visualisation
  useEffect(() => {
    if (!canvasRef.current || !analyserRef.current || !isInitialized) return
    if ((isRecording && isPaused) || (!isRecording && !audioElement)) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const bufferLength = analyserRef.current.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    const draw = () => {
      if (!ctx || !analyserRef.current) return

      // Ajuster la taille du canvas si nécessaire
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)

      // Effacer le canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Remplir le fond
      ctx.fillStyle = backgroundColor
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Obtenir les données audio
      if (visualizationType === "bars" || visualizationType === "circle") {
        analyserRef.current.getByteFrequencyData(dataArray)
      } else {
        analyserRef.current.getByteTimeDomainData(dataArray)
      }

      // Dessiner la visualisation
      if (visualizationType === "bars") {
        drawBars(ctx, dataArray, canvas.width / dpr, canvas.height / dpr)
      } else if (visualizationType === "wave") {
        drawWave(ctx, dataArray, canvas.width / dpr, canvas.height / dpr)
      } else if (visualizationType === "circle") {
        drawCircle(ctx, dataArray, canvas.width / dpr, canvas.height / dpr)
      }

      // Continuer l'animation
      animationRef.current = requestAnimationFrame(draw)
    }

    const drawBars = (ctx: CanvasRenderingContext2D, dataArray: Uint8Array, width: number, height: number) => {
      const totalBars = Math.floor(width / (barWidth + gap))
      const step = Math.floor(dataArray.length / totalBars)
      const barHeightMultiplier = height / 255

      ctx.fillStyle = color

      for (let i = 0; i < totalBars; i++) {
        const dataIndex = i * step
        const barHeight = dataArray[dataIndex] * barHeightMultiplier
        const x = i * (barWidth + gap)
        const y = height - barHeight

        // Dessiner un rectangle arrondi
        const radius = barWidth / 2
        ctx.beginPath()
        ctx.moveTo(x + radius, y)
        ctx.lineTo(x + barWidth - radius, y)
        ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius)
        ctx.lineTo(x + barWidth, height - radius)
        ctx.quadraticCurveTo(x + barWidth, height, x + barWidth - radius, height)
        ctx.lineTo(x + radius, height)
        ctx.quadraticCurveTo(x, height, x, height - radius)
        ctx.lineTo(x, y + radius)
        ctx.quadraticCurveTo(x, y, x + radius, y)
        ctx.closePath()
        ctx.fill()
      }
    }

    const drawWave = (ctx: CanvasRenderingContext2D, dataArray: Uint8Array, width: number, height: number) => {
      const sliceWidth = width / dataArray.length
      const centerY = height / 2

      ctx.lineWidth = 2
      ctx.strokeStyle = color
      ctx.beginPath()
      ctx.moveTo(0, centerY)

      for (let i = 0; i < dataArray.length; i++) {
        const x = i * sliceWidth
        const y = (dataArray[i] / 128.0) * centerY
        ctx.lineTo(x, y)
      }

      ctx.lineTo(width, centerY)
      ctx.stroke()

      // Ajouter un effet de remplissage dégradé
      const gradient = ctx.createLinearGradient(0, 0, 0, height)
      gradient.addColorStop(0, "rgba(244, 63, 94, 0.2)")
      gradient.addColorStop(1, "rgba(244, 63, 94, 0.05)")

      ctx.fillStyle = gradient
      ctx.lineTo(width, height)
      ctx.lineTo(0, height)
      ctx.fill()
    }

    const drawCircle = (ctx: CanvasRenderingContext2D, dataArray: Uint8Array, width: number, height: number) => {
      const centerX = width / 2
      const centerY = height / 2
      const radius = Math.min(centerX, centerY) * 0.8
      const angleStep = (2 * Math.PI) / dataArray.length

      // Dessiner un cercle de fond
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius * 0.9, 0, 2 * Math.PI)
      ctx.fillStyle = "rgba(244, 63, 94, 0.1)"
      ctx.fill()

      // Dessiner les barres en cercle
      ctx.fillStyle = color
      for (let i = 0; i < dataArray.length; i += 4) {
        const barHeight = (dataArray[i] / 255) * (radius * 0.5)
        const angle = i * angleStep

        const x1 = centerX + Math.cos(angle) * (radius - barHeight)
        const y1 = centerY + Math.sin(angle) * (radius - barHeight)
        const x2 = centerX + Math.cos(angle) * radius
        const y2 = centerY + Math.sin(angle) * radius

        ctx.beginPath()
        ctx.lineWidth = 2
        ctx.strokeStyle = color
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }
    }

    // Démarrer l'animation
    draw()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isInitialized, isRecording, isPaused, audioElement, color, backgroundColor, barWidth, gap, visualizationType])

  return <canvas ref={canvasRef} className={`w-full rounded-lg ${className}`} style={{ height: `${height}px` }} />
}
