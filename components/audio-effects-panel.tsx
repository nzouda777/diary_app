"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AudioVisualizer } from "@/components/audio-visualizer"
import { Save, RotateCcw, Play, Pause } from "lucide-react"

interface AudioEffectsPanelProps {
  audioBlob: Blob
  onSave: (processedBlob: Blob) => void
  onCancel: () => void
}

export function AudioEffectsPanel({ audioBlob, onSave, onCancel }: AudioEffectsPanelProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [activeTab, setActiveTab] = useState("reverb")
  const [previewMode, setPreviewMode] = useState(false)
  const [presetName, setPresetName] = useState("custom")

  // Références audio
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null)
  const audioBufferRef = useRef<AudioBuffer | null>(null)
  const originalAudioBufferRef = useRef<AudioBuffer | null>(null)
  const audioElementRef = useRef<HTMLAudioElement | null>(null)
  const analyserNodeRef = useRef<AnalyserNode | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Nœuds d'effets
  const reverbNodeRef = useRef<ConvolverNode | null>(null)
  const equalizerNodesRef = useRef<BiquadFilterNode[]>([])
  const distortionNodeRef = useRef<WaveShaperNode | null>(null)
  const compressorNodeRef = useRef<DynamicsCompressorNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)

  // États des paramètres d'effets
  const [reverbParams, setReverbParams] = useState({
    enabled: false,
    mix: 30,
    decay: 2.0,
    type: "hall",
  })

  const [eqParams, setEqParams] = useState({
    enabled: false,
    bass: 0,
    mid: 0,
    treble: 0,
  })

  const [distortionParams, setDistortionParams] = useState({
    enabled: false,
    amount: 20,
  })

  const [compressorParams, setCompressorParams] = useState({
    enabled: false,
    threshold: -24,
    ratio: 4,
    attack: 0.003,
    release: 0.25,
  })

  const [pitchParams, setPitchParams] = useState({
    enabled: false,
    shift: 0,
  })

  const [volumeParams, setVolumeParams] = useState({
    gain: 1.0,
  })

  // Presets d'effets
  const presets = {
    custom: { name: "Personnalisé" },
    radio: {
      name: "Radio",
      eq: { enabled: true, bass: -5, mid: 5, treble: 2 },
      distortion: { enabled: true, amount: 15 },
      reverb: { enabled: false, mix: 0, decay: 0, type: "hall" },
      compressor: { enabled: true, threshold: -20, ratio: 6, attack: 0.01, release: 0.3 },
      pitch: { enabled: false, shift: 0 },
      volume: { gain: 1.2 },
    },
    telephone: {
      name: "Téléphone",
      eq: { enabled: true, bass: -10, mid: 5, treble: -8 },
      distortion: { enabled: true, amount: 25 },
      reverb: { enabled: false, mix: 0, decay: 0, type: "hall" },
      compressor: { enabled: true, threshold: -15, ratio: 5, attack: 0.005, release: 0.2 },
      pitch: { enabled: false, shift: 0 },
      volume: { gain: 1.3 },
    },
    robot: {
      name: "Robot",
      eq: { enabled: true, bass: 3, mid: -5, treble: 8 },
      distortion: { enabled: true, amount: 40 },
      reverb: { enabled: true, mix: 20, decay: 1.0, type: "plate" },
      compressor: { enabled: true, threshold: -30, ratio: 12, attack: 0, release: 0.1 },
      pitch: { enabled: true, shift: -5 },
      volume: { gain: 1.1 },
    },
    cathedral: {
      name: "Cathédrale",
      eq: { enabled: true, bass: 3, mid: 0, treble: 2 },
      distortion: { enabled: false, amount: 0 },
      reverb: { enabled: true, mix: 70, decay: 4.0, type: "hall" },
      compressor: { enabled: true, threshold: -24, ratio: 3, attack: 0.01, release: 0.5 },
      pitch: { enabled: false, shift: 0 },
      volume: { gain: 0.9 },
    },
    underwater: {
      name: "Sous l'eau",
      eq: { enabled: true, bass: 5, mid: -8, treble: -15 },
      distortion: { enabled: true, amount: 10 },
      reverb: { enabled: true, mix: 50, decay: 3.0, type: "hall" },
      compressor: { enabled: true, threshold: -20, ratio: 4, attack: 0.02, release: 0.4 },
      pitch: { enabled: true, shift: -2 },
      volume: { gain: 1.0 },
    },
  }

  // Initialiser le contexte audio et charger l'audio
  useEffect(() => {
    const initAudio = async () => {
      try {
        // Créer un contexte audio
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
        audioContextRef.current = audioContext

        // Créer un élément audio pour la prévisualisation
        const audioElement = new Audio()
        audioElement.src = URL.createObjectURL(audioBlob)
        audioElementRef.current = audioElement

        // Charger le blob dans un buffer
        const arrayBuffer = await audioBlob.arrayBuffer()
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
        audioBufferRef.current = audioBuffer
        originalAudioBufferRef.current = audioBuffer

        // Configurer la durée
        setDuration(audioBuffer.duration)

        // Créer un analyseur pour la visualisation
        const analyserNode = audioContext.createAnalyser()
        analyserNode.fftSize = 1024
        analyserNodeRef.current = analyserNode

        // Créer les nœuds d'effets
        setupEffectNodes(audioContext)

        // Configurer les gestionnaires d'événements pour l'élément audio
        audioElement.addEventListener("ended", () => {
          setIsPlaying(false)
          setCurrentTime(0)
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
          }
        })

        audioElement.addEventListener("timeupdate", () => {
          setCurrentTime(audioElement.currentTime)
        })
      } catch (error) {
        console.error("Erreur lors de l'initialisation audio:", error)
      }
    }

    initAudio()

    return () => {
      // Nettoyer les ressources
      if (sourceNodeRef.current) {
        sourceNodeRef.current.disconnect()
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause()
        audioElementRef.current.src = ""
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [audioBlob])

  // Configurer les nœuds d'effets
  const setupEffectNodes = (audioContext: AudioContext) => {
    // Réverbération
    const reverbNode = audioContext.createConvolver()
    reverbNodeRef.current = reverbNode

    // Égaliseur (basses, médiums, aigus)
    const bassFilter = audioContext.createBiquadFilter()
    bassFilter.type = "lowshelf"
    bassFilter.frequency.value = 200

    const midFilter = audioContext.createBiquadFilter()
    midFilter.type = "peaking"
    midFilter.frequency.value = 1000
    midFilter.Q.value = 0.5

    const trebleFilter = audioContext.createBiquadFilter()
    trebleFilter.type = "highshelf"
    trebleFilter.frequency.value = 3000

    equalizerNodesRef.current = [bassFilter, midFilter, trebleFilter]

    // Distorsion
    const distortionNode = audioContext.createWaveShaper()
    distortionNodeRef.current = distortionNode

    // Compresseur
    const compressorNode = audioContext.createDynamicsCompressor()
    compressorNodeRef.current = compressorNode

    // Gain (volume)
    const gainNode = audioContext.createGain()
    gainNodeRef.current = gainNode
  }

  // Générer une impulsion de réverbération
  const generateReverbImpulse = (decay: number, type: string) => {
    if (!audioContextRef.current || !reverbNodeRef.current) return

    const sampleRate = audioContextRef.current.sampleRate
    const length = sampleRate * decay
    const impulse = audioContextRef.current.createBuffer(2, length, sampleRate)
    const impulseL = impulse.getChannelData(0)
    const impulseR = impulse.getChannelData(1)

    // Différents types de réverbération
    if (type === "hall") {
      // Simulation d'une grande salle
      for (let i = 0; i < length; i++) {
        const n = i / length
        impulseL[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay)
        impulseR[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay)
      }
    } else if (type === "plate") {
      // Simulation d'une plaque métallique
      for (let i = 0; i < length; i++) {
        const n = i / length
        impulseL[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay * 0.8)
        impulseR[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay * 0.8)
      }
    } else if (type === "room") {
      // Simulation d'une petite pièce
      for (let i = 0; i < length; i++) {
        const n = i / length
        impulseL[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay * 1.2)
        impulseR[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay * 1.2)
      }
    }

    reverbNodeRef.current.buffer = impulse
  }

  // Créer une courbe de distorsion
  const createDistortionCurve = (amount: number) => {
    const samples = 44100
    const curve = new Float32Array(samples)
    const deg = Math.PI / 180
    const k = (amount / 100) * 50 // Normaliser entre 0 et 50

    for (let i = 0; i < samples; ++i) {
      const x = (i * 2) / samples - 1
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x))
    }

    return curve
  }

  // Appliquer les effets à l'audio
  const applyEffects = (preview = false) => {
    if (!audioContextRef.current || !audioBufferRef.current) return

    // Arrêter la lecture en cours si elle existe
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop()
      sourceNodeRef.current.disconnect()
    }

    // Créer un nouveau nœud source
    const sourceNode = audioContextRef.current.createBufferSource()
    sourceNode.buffer = audioBufferRef.current
    sourceNodeRef.current = sourceNode

    // Créer un nœud de gain pour le mix de réverbération
    const dryGainNode = audioContextRef.current.createGain()
    const wetGainNode = audioContextRef.current.createGain()
    const outputGainNode = audioContextRef.current.createGain()

    // Configurer la chaîne d'effets
    let currentNode: AudioNode = sourceNode

    // Appliquer l'égaliseur
    if (eqParams.enabled) {
      const [bassFilter, midFilter, trebleFilter] = equalizerNodesRef.current
      bassFilter.gain.value = eqParams.bass
      midFilter.gain.value = eqParams.mid
      trebleFilter.gain.value = eqParams.treble

      currentNode.connect(bassFilter)
      bassFilter.connect(midFilter)
      midFilter.connect(trebleFilter)
      currentNode = trebleFilter
    }

    // Appliquer la distorsion
    if (distortionParams.enabled && distortionNodeRef.current) {
      distortionNodeRef.current.curve = createDistortionCurve(distortionParams.amount)
      distortionNodeRef.current.oversample = "4x"
      currentNode.connect(distortionNodeRef.current)
      currentNode = distortionNodeRef.current
    }

    // Appliquer le compresseur
    if (compressorParams.enabled && compressorNodeRef.current) {
      compressorNodeRef.current.threshold.value = compressorParams.threshold
      compressorNodeRef.current.ratio.value = compressorParams.ratio
      compressorNodeRef.current.attack.value = compressorParams.attack
      compressorNodeRef.current.release.value = compressorParams.release
      currentNode.connect(compressorNodeRef.current)
      currentNode = compressorNodeRef.current
    }

    // Appliquer la réverbération (avec mix sec/humide)
    if (reverbParams.enabled && reverbNodeRef.current) {
      generateReverbImpulse(reverbParams.decay, reverbParams.type)

      // Configurer le mix sec/humide
      const wetLevel = reverbParams.mix / 100
      const dryLevel = 1 - wetLevel

      dryGainNode.gain.value = dryLevel
      wetGainNode.gain.value = wetLevel

      // Chemin sec
      currentNode.connect(dryGainNode)
      dryGainNode.connect(outputGainNode)

      // Chemin humide (avec réverbération)
      currentNode.connect(reverbNodeRef.current)
      reverbNodeRef.current.connect(wetGainNode)
      wetGainNode.connect(outputGainNode)

      currentNode = outputGainNode
    }

    // Appliquer le gain (volume)
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volumeParams.gain
      currentNode.connect(gainNodeRef.current)
      currentNode = gainNodeRef.current
    }

    // Connecter à l'analyseur pour la visualisation
    if (analyserNodeRef.current) {
      currentNode.connect(analyserNodeRef.current)
      if (preview) {
        analyserNodeRef.current.connect(audioContextRef.current.destination)
      }
    }

    // Si c'est une prévisualisation, jouer l'audio
    if (preview) {
      sourceNode.start(0)
      setIsPlaying(true)

      // Mettre à jour le temps de lecture
      intervalRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            if (intervalRef.current) {
              clearInterval(intervalRef.current)
            }
            setIsPlaying(false)
            return 0
          }
          return prev + 0.1
        })
      }, 100)

      // Arrêter la lecture à la fin
      sourceNode.onended = () => {
        setIsPlaying(false)
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      }
    }

    return currentNode
  }

  // Prévisualiser les effets
  const previewEffects = () => {
    if (isPlaying) {
      // Arrêter la lecture
      if (sourceNodeRef.current) {
        sourceNodeRef.current.stop()
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      setIsPlaying(false)
      setCurrentTime(0)
    } else {
      // Démarrer la lecture avec effets
      setCurrentTime(0)
      applyEffects(true)
    }
  }

  // Traiter et sauvegarder l'audio avec les effets
  const processAndSaveAudio = async () => {
    if (!audioContextRef.current || !audioBufferRef.current || !originalAudioBufferRef.current) return

    setIsProcessing(true)

    try {
      // Créer un contexte audio hors ligne pour le rendu
      const offlineContext = new OfflineAudioContext(
        originalAudioBufferRef.current.numberOfChannels,
        originalAudioBufferRef.current.length,
        originalAudioBufferRef.current.sampleRate,
      )

      // Configurer les nœuds d'effets dans le contexte hors ligne
      const sourceNode = offlineContext.createBufferSource()
      sourceNode.buffer = originalAudioBufferRef.current

      // Recréer les nœuds d'effets pour le contexte hors ligne
      const reverbNode = offlineContext.createConvolver()
      const bassFilter = offlineContext.createBiquadFilter()
      bassFilter.type = "lowshelf"
      bassFilter.frequency.value = 200

      const midFilter = offlineContext.createBiquadFilter()
      midFilter.type = "peaking"
      midFilter.frequency.value = 1000
      midFilter.Q.value = 0.5

      const trebleFilter = offlineContext.createBiquadFilter()
      trebleFilter.type = "highshelf"
      trebleFilter.frequency.value = 3000

      const distortionNode = offlineContext.createWaveShaper()
      const compressorNode = offlineContext.createDynamicsCompressor()
      const gainNode = offlineContext.createGain()

      // Configurer la chaîne d'effets
      let currentNode: AudioNode = sourceNode

      // Appliquer l'égaliseur
      if (eqParams.enabled) {
        bassFilter.gain.value = eqParams.bass
        midFilter.gain.value = eqParams.mid
        trebleFilter.gain.value = eqParams.treble

        currentNode.connect(bassFilter)
        bassFilter.connect(midFilter)
        midFilter.connect(trebleFilter)
        currentNode = trebleFilter
      }

      // Appliquer la distorsion
      if (distortionParams.enabled) {
        distortionNode.curve = createDistortionCurve(distortionParams.amount)
        distortionNode.oversample = "4x"
        currentNode.connect(distortionNode)
        currentNode = distortionNode
      }

      // Appliquer le compresseur
      if (compressorParams.enabled) {
        compressorNode.threshold.value = compressorParams.threshold
        compressorNode.ratio.value = compressorParams.ratio
        compressorNode.attack.value = compressorParams.attack
        compressorNode.release.value = compressorParams.release
        currentNode.connect(compressorNode)
        currentNode = compressorNode
      }

      // Appliquer la réverbération
      if (reverbParams.enabled) {
        // Créer une impulsion de réverbération
        const sampleRate = offlineContext.sampleRate
        const length = sampleRate * reverbParams.decay
        const impulse = offlineContext.createBuffer(2, length, sampleRate)
        const impulseL = impulse.getChannelData(0)
        const impulseR = impulse.getChannelData(1)

        // Générer l'impulsion selon le type
        if (reverbParams.type === "hall") {
          for (let i = 0; i < length; i++) {
            const n = i / length
            impulseL[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, reverbParams.decay)
            impulseR[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, reverbParams.decay)
          }
        } else if (reverbParams.type === "plate") {
          for (let i = 0; i < length; i++) {
            const n = i / length
            impulseL[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, reverbParams.decay * 0.8)
            impulseR[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, reverbParams.decay * 0.8)
          }
        } else if (reverbParams.type === "room") {
          for (let i = 0; i < length; i++) {
            const n = i / length
            impulseL[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, reverbParams.decay * 1.2)
            impulseR[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, reverbParams.decay * 1.2)
          }
        }

        reverbNode.buffer = impulse

        // Configurer le mix sec/humide
        const dryGainNode = offlineContext.createGain()
        const wetGainNode = offlineContext.createGain()
        const outputGainNode = offlineContext.createGain()

        const wetLevel = reverbParams.mix / 100
        const dryLevel = 1 - wetLevel

        dryGainNode.gain.value = dryLevel
        wetGainNode.gain.value = wetLevel

        // Chemin sec
        currentNode.connect(dryGainNode)
        dryGainNode.connect(outputGainNode)

        // Chemin humide (avec réverbération)
        currentNode.connect(reverbNode)
        reverbNode.connect(wetGainNode)
        wetGainNode.connect(outputGainNode)

        currentNode = outputGainNode
      }

      // Appliquer le gain (volume)
      gainNode.gain.value = volumeParams.gain
      currentNode.connect(gainNode)
      currentNode.connect(offlineContext.destination)

      // Démarrer le traitement
      sourceNode.start(0)
      const renderedBuffer = await offlineContext.startRendering()

      // Convertir le buffer en blob
      const audioData = new Float32Array(renderedBuffer.length * renderedBuffer.numberOfChannels)
      for (let channel = 0; channel < renderedBuffer.numberOfChannels; channel++) {
        const channelData = renderedBuffer.getChannelData(channel)
        for (let i = 0; i < renderedBuffer.length; i++) {
          audioData[i * renderedBuffer.numberOfChannels + channel] = channelData[i]
        }
      }

      // Créer un WAV à partir des données audio
      const wavBlob = await audioBufferToWav(renderedBuffer)

      // Appeler le callback avec le nouveau blob
      onSave(wavBlob)
    } catch (error) {
      console.error("Erreur lors du traitement audio:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  // Convertir un AudioBuffer en WAV
  const audioBufferToWav = (buffer: AudioBuffer): Promise<Blob> => {
    return new Promise((resolve) => {
      const numChannels = buffer.numberOfChannels
      const length = buffer.length * numChannels * 2
      const sampleRate = buffer.sampleRate
      const arrayBuffer = new ArrayBuffer(44 + length)
      const view = new DataView(arrayBuffer)

      // RIFF chunk descriptor
      writeString(view, 0, "RIFF")
      view.setUint32(4, 36 + length, true)
      writeString(view, 8, "WAVE")

      // FMT sub-chunk
      writeString(view, 12, "fmt ")
      view.setUint32(16, 16, true)
      view.setUint16(20, 1, true)
      view.setUint16(22, numChannels, true)
      view.setUint32(24, sampleRate, true)
      view.setUint32(28, sampleRate * numChannels * 2, true)
      view.setUint16(32, numChannels * 2, true)
      view.setUint16(34, 16, true)

      // Data sub-chunk
      writeString(view, 36, "data")
      view.setUint32(40, length, true)

      // Write the PCM samples
      const data = new Float32Array(buffer.length * numChannels)
      let offset = 44
      for (let i = 0; i < buffer.length; i++) {
        for (let channel = 0; channel < numChannels; channel++) {
          const sample = buffer.getChannelData(channel)[i]
          let value = Math.max(-1, Math.min(1, sample))
          value = value < 0 ? value * 0x8000 : value * 0x7fff
          view.setInt16(offset, value, true)
          offset += 2
        }
      }

      const blob = new Blob([view], { type: "audio/wav" })
      resolve(blob)
    })
  }

  // Fonction utilitaire pour écrire une chaîne dans un DataView
  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i))
    }
  }

  // Réinitialiser les effets
  const resetEffects = () => {
    setReverbParams({
      enabled: false,
      mix: 30,
      decay: 2.0,
      type: "hall",
    })

    setEqParams({
      enabled: false,
      bass: 0,
      mid: 0,
      treble: 0,
    })

    setDistortionParams({
      enabled: false,
      amount: 20,
    })

    setCompressorParams({
      enabled: false,
      threshold: -24,
      ratio: 4,
      attack: 0.003,
      release: 0.25,
    })

    setPitchParams({
      enabled: false,
      shift: 0,
    })

    setVolumeParams({
      gain: 1.0,
    })

    setPresetName("custom")
  }

  // Appliquer un preset
  const applyPreset = (preset: string) => {
    setPresetName(preset)

    if (preset === "custom") {
      return
    }

    const presetData = presets[preset as keyof typeof presets]
    if (!presetData) return

    if ("eq" in presetData) {
      setEqParams(presetData.eq as any)
    }

    if ("distortion" in presetData) {
      setDistortionParams(presetData.distortion as any)
    }

    if ("reverb" in presetData) {
      setReverbParams(presetData.reverb as any)
    }

    if ("compressor" in presetData) {
      setCompressorParams(presetData.compressor as any)
    }

    if ("pitch" in presetData) {
      setPitchParams(presetData.pitch as any)
    }

    if ("volume" in presetData) {
      setVolumeParams(presetData.volume as any)
    }
  }

  // Formater le temps (secondes -> MM:SS)
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  return (
    <div className="space-y-6 rounded-lg border border-rose-100 bg-white p-6 shadow-md">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-rose-700">Effets audio</h3>
        <div className="flex items-center gap-2">
          <Label htmlFor="preview-mode" className="text-sm">
            Mode prévisualisation
          </Label>
          <Switch
            id="preview-mode"
            checked={previewMode}
            onCheckedChange={setPreviewMode}
            className="data-[state=checked]:bg-rose-500"
          />
        </div>
      </div>

      <div className="rounded-lg border border-rose-100 bg-rose-50/30 p-4">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant={isPlaying ? "outline" : "default"}
              size="sm"
              className={`h-10 w-10 rounded-full ${isPlaying ? "border-rose-200 text-rose-500" : "bg-rose-500"}`}
              onClick={previewEffects}
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <div className="text-sm font-medium">
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="preset-select" className="text-sm">
              Preset:
            </Label>
            <Select value={presetName} onValueChange={applyPreset}>
              <SelectTrigger id="preset-select" className="w-[180px]">
                <SelectValue placeholder="Sélectionner un preset" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="custom">{presets.custom.name}</SelectItem>
                <SelectItem value="radio">{presets.radio.name}</SelectItem>
                <SelectItem value="telephone">{presets.telephone.name}</SelectItem>
                <SelectItem value="robot">{presets.robot.name}</SelectItem>
                <SelectItem value="cathedral">{presets.cathedral.name}</SelectItem>
                <SelectItem value="underwater">{presets.underwater.name}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="h-24 overflow-hidden rounded-lg border border-rose-100 bg-white">
          <AudioVisualizer
            audioElement={audioElementRef.current}
            visualizationType="wave"
            height={96}
            color="rgba(244, 63, 94, 0.6)"
            backgroundColor="rgba(255, 255, 255, 1)"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="reverb">Réverbération</TabsTrigger>
          <TabsTrigger value="eq">Égaliseur</TabsTrigger>
          <TabsTrigger value="distortion">Distorsion</TabsTrigger>
          <TabsTrigger value="compressor">Compresseur</TabsTrigger>
          <TabsTrigger value="volume">Volume</TabsTrigger>
        </TabsList>

        <TabsContent value="reverb" className="space-y-4 rounded-lg border border-rose-50 bg-white p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-rose-700">Réverbération</h4>
            <div className="flex items-center gap-2">
              <Label htmlFor="reverb-enabled" className="text-sm">
                Activé
              </Label>
              <Switch
                id="reverb-enabled"
                checked={reverbParams.enabled}
                onCheckedChange={(checked) => setReverbParams({ ...reverbParams, enabled: checked })}
                className="data-[state=checked]:bg-rose-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="reverb-mix" className="text-sm">
                  Mix
                </Label>
                <span className="text-xs text-gray-500">{reverbParams.mix}%</span>
              </div>
              <Slider
                id="reverb-mix"
                min={0}
                max={100}
                step={1}
                value={[reverbParams.mix]}
                onValueChange={(value) => setReverbParams({ ...reverbParams, mix: value[0] })}
                disabled={!reverbParams.enabled}
                className="data-[disabled]:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="reverb-decay" className="text-sm">
                  Déclin
                </Label>
                <span className="text-xs text-gray-500">{reverbParams.decay.toFixed(1)}s</span>
              </div>
              <Slider
                id="reverb-decay"
                min={0.1}
                max={10}
                step={0.1}
                value={[reverbParams.decay]}
                onValueChange={(value) => setReverbParams({ ...reverbParams, decay: value[0] })}
                disabled={!reverbParams.enabled}
                className="data-[disabled]:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reverb-type" className="text-sm">
                Type
              </Label>
              <Select
                value={reverbParams.type}
                onValueChange={(value) => setReverbParams({ ...reverbParams, type: value })}
                disabled={!reverbParams.enabled}
              >
                <SelectTrigger id="reverb-type">
                  <SelectValue placeholder="Sélectionner un type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hall">Grande salle</SelectItem>
                  <SelectItem value="room">Petite pièce</SelectItem>
                  <SelectItem value="plate">Plaque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="eq" className="space-y-4 rounded-lg border border-rose-50 bg-white p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-rose-700">Égaliseur</h4>
            <div className="flex items-center gap-2">
              <Label htmlFor="eq-enabled" className="text-sm">
                Activé
              </Label>
              <Switch
                id="eq-enabled"
                checked={eqParams.enabled}
                onCheckedChange={(checked) => setEqParams({ ...eqParams, enabled: checked })}
                className="data-[state=checked]:bg-rose-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="eq-bass" className="text-sm">
                  Basses
                </Label>
                <span className="text-xs text-gray-500">
                  {eqParams.bass > 0 ? "+" : ""}
                  {eqParams.bass} dB
                </span>
              </div>
              <Slider
                id="eq-bass"
                min={-15}
                max={15}
                step={1}
                value={[eqParams.bass]}
                onValueChange={(value) => setEqParams({ ...eqParams, bass: value[0] })}
                disabled={!eqParams.enabled}
                className="data-[disabled]:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="eq-mid" className="text-sm">
                  Médiums
                </Label>
                <span className="text-xs text-gray-500">
                  {eqParams.mid > 0 ? "+" : ""}
                  {eqParams.mid} dB
                </span>
              </div>
              <Slider
                id="eq-mid"
                min={-15}
                max={15}
                step={1}
                value={[eqParams.mid]}
                onValueChange={(value) => setEqParams({ ...eqParams, mid: value[0] })}
                disabled={!eqParams.enabled}
                className="data-[disabled]:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="eq-treble" className="text-sm">
                  Aigus
                </Label>
                <span className="text-xs text-gray-500">
                  {eqParams.treble > 0 ? "+" : ""}
                  {eqParams.treble} dB
                </span>
              </div>
              <Slider
                id="eq-treble"
                min={-15}
                max={15}
                step={1}
                value={[eqParams.treble]}
                onValueChange={(value) => setEqParams({ ...eqParams, treble: value[0] })}
                disabled={!eqParams.enabled}
                className="data-[disabled]:opacity-50"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="distortion" className="space-y-4 rounded-lg border border-rose-50 bg-white p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-rose-700">Distorsion</h4>
            <div className="flex items-center gap-2">
              <Label htmlFor="distortion-enabled" className="text-sm">
                Activé
              </Label>
              <Switch
                id="distortion-enabled"
                checked={distortionParams.enabled}
                onCheckedChange={(checked) => setDistortionParams({ ...distortionParams, enabled: checked })}
                className="data-[state=checked]:bg-rose-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="distortion-amount" className="text-sm">
                Intensité
              </Label>
              <span className="text-xs text-gray-500">{distortionParams.amount}%</span>
            </div>
            <Slider
              id="distortion-amount"
              min={0}
              max={100}
              step={1}
              value={[distortionParams.amount]}
              onValueChange={(value) => setDistortionParams({ ...distortionParams, amount: value[0] })}
              disabled={!distortionParams.enabled}
              className="data-[disabled]:opacity-50"
            />
          </div>
        </TabsContent>

        <TabsContent value="compressor" className="space-y-4 rounded-lg border border-rose-50 bg-white p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-rose-700">Compresseur</h4>
            <div className="flex items-center gap-2">
              <Label htmlFor="compressor-enabled" className="text-sm">
                Activé
              </Label>
              <Switch
                id="compressor-enabled"
                checked={compressorParams.enabled}
                onCheckedChange={(checked) => setCompressorParams({ ...compressorParams, enabled: checked })}
                className="data-[state=checked]:bg-rose-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="compressor-threshold" className="text-sm">
                  Seuil
                </Label>
                <span className="text-xs text-gray-500">{compressorParams.threshold} dB</span>
              </div>
              <Slider
                id="compressor-threshold"
                min={-60}
                max={0}
                step={1}
                value={[compressorParams.threshold]}
                onValueChange={(value) => setCompressorParams({ ...compressorParams, threshold: value[0] })}
                disabled={!compressorParams.enabled}
                className="data-[disabled]:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="compressor-ratio" className="text-sm">
                  Ratio
                </Label>
                <span className="text-xs text-gray-500">{compressorParams.ratio}:1</span>
              </div>
              <Slider
                id="compressor-ratio"
                min={1}
                max={20}
                step={0.5}
                value={[compressorParams.ratio]}
                onValueChange={(value) => setCompressorParams({ ...compressorParams, ratio: value[0] })}
                disabled={!compressorParams.enabled}
                className="data-[disabled]:opacity-50"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="compressor-attack" className="text-sm">
                    Attaque
                  </Label>
                  <span className="text-xs text-gray-500">{(compressorParams.attack * 1000).toFixed(1)} ms</span>
                </div>
                <Slider
                  id="compressor-attack"
                  min={0}
                  max={1}
                  step={0.001}
                  value={[compressorParams.attack]}
                  onValueChange={(value) => setCompressorParams({ ...compressorParams, attack: value[0] })}
                  disabled={!compressorParams.enabled}
                  className="data-[disabled]:opacity-50"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="compressor-release" className="text-sm">
                    Relâchement
                  </Label>
                  <span className="text-xs text-gray-500">{compressorParams.release.toFixed(2)} s</span>
                </div>
                <Slider
                  id="compressor-release"
                  min={0.01}
                  max={1}
                  step={0.01}
                  value={[compressorParams.release]}
                  onValueChange={(value) => setCompressorParams({ ...compressorParams, release: value[0] })}
                  disabled={!compressorParams.enabled}
                  className="data-[disabled]:opacity-50"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="volume" className="space-y-4 rounded-lg border border-rose-50 bg-white p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-rose-700">Volume</h4>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="volume-gain" className="text-sm">
                Gain
              </Label>
              <span className="text-xs text-gray-500">{(volumeParams.gain * 100).toFixed(0)}%</span>
            </div>
            <Slider
              id="volume-gain"
              min={0}
              max={2}
              step={0.05}
              value={[volumeParams.gain]}
              onValueChange={(value) => setVolumeParams({ ...volumeParams, gain: value[0] })}
            />
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-between">
        <div>
          <Button variant="outline" size="sm" onClick={resetEffects} className="mr-2">
            <RotateCcw className="mr-2 h-4 w-4" />
            Réinitialiser
          </Button>
          {previewMode && (
            <Button variant="outline" size="sm" onClick={previewEffects}>
              {isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
              {isPlaying ? "Pause" : "Prévisualiser"}
            </Button>
          )}
        </div>
        <div>
          <Button variant="outline" size="sm" onClick={onCancel} className="mr-2">
            Annuler
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={processAndSaveAudio}
            disabled={isProcessing}
            className="bg-rose-500 hover:bg-rose-600"
          >
            {isProcessing ? (
              <>
                <svg
                  className="mr-2 h-4 w-4 animate-spin"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Traitement...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Appliquer et sauvegarder
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
