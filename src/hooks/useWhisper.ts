import { useState, useEffect, useRef, useCallback } from 'react'

// Initialize transformers with proper backend setup
const initTransformers = async () => {
  // Import ONNX runtime first
  await import('onnxruntime-web')
  
  // Then import transformers
  const transformers = await import('@xenova/transformers')
  const { pipeline, env } = transformers
  
  // Set environment variables
  env.allowLocalModels = false
  
  return { pipeline, env }
}

interface UseWhisperOptions {
  language: 'id' | 'en'
  onTranscript: (text: string) => void
}

interface UseWhisperReturn {
  isListening: boolean
  isProcessing: boolean
  startListening: () => Promise<void>
  stopListening: () => void
  error: string | null
  loadingProgress: number | null
}

export function useWhisper({ language, onTranscript }: UseWhisperOptions): UseWhisperReturn {
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [transcriber, setTranscriber] = useState<any>(null)
  const [modelLoading, setModelLoading] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState<number | null>(null)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const processingIntervalRef = useRef<number | null>(null)

  // Load Whisper model
  useEffect(() => {
    let isMounted = true

    const loadModel = async () => {
      try {
        setModelLoading(true)
        setError(null)
        
        console.log('Loading Whisper model...')
        const { pipeline } = await initTransformers()
        
        const transcribe = await pipeline(
          'automatic-speech-recognition',
          'Xenova/whisper-tiny', // Menggunakan model tiny untuk loading lebih cepat (~75MB vs 150MB)
          {
            progress_callback: (progress: any) => {
              if (progress.status === 'progress') {
                const percent = Math.round(progress.progress * 100)
                console.log(`Loading model: ${percent}%`)
                if (isMounted) {
                  setLoadingProgress(percent)
                  setModelLoading(true)
                }
              }
            }
          }
        )
        
        if (isMounted) {
          setTranscriber(() => transcribe)
          setModelLoading(false)
          setLoadingProgress(null)
          console.log('Model loaded successfully')
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Gagal memuat model Whisper')
          setModelLoading(false)
          console.error('Error loading model:', err)
        }
      }
    }

    loadModel()

    return () => {
      isMounted = false
    }
  }, [])

  const processAudioChunk = useCallback(async (audioBlob: Blob) => {
    if (!transcriber) {
      console.warn('Transcriber not ready')
      return
    }

    try {
      setIsProcessing(true)
      setError(null)

      // Decode audio blob to Float32Array
      const arrayBuffer = await audioBlob.arrayBuffer()
      const audioContext = new AudioContext({ sampleRate: 16000 })
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
      
      // Get mono channel data
      const audioData = audioBuffer.getChannelData(0)
      
      // Resample to 16kHz if needed
      let processedData = audioData
      if (audioBuffer.sampleRate !== 16000) {
        const resampleRatio = audioBuffer.sampleRate / 16000
        const newLength = Math.round(audioData.length / resampleRatio)
        processedData = new Float32Array(newLength)
        for (let i = 0; i < newLength; i++) {
          processedData[i] = audioData[Math.round(i * resampleRatio)]
        }
      }

      audioContext.close()

      // Transcribe
      const result = await transcriber(processedData, {
        language: language,
        task: 'transcribe',
        return_timestamps: false,
      })

      if (result?.text) {
        const text = result.text.trim()
        if (text) {
          onTranscript(text)
        }
      }
    } catch (err: any) {
      console.error('Transcription error:', err)
      setError(err.message || 'Error saat transkripsi')
    } finally {
      setIsProcessing(false)
    }
  }, [transcriber, language, onTranscript])

  const startListening = useCallback(async () => {
    try {
      if (!transcriber) {
        setError('Model belum siap. Silakan tunggu sebentar...')
        return
      }

      setError(null)

      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        } 
      })

      streamRef.current = stream

      // Use MediaRecorder API
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })

      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.start(3000) // Collect data every 3 seconds

      // Process audio chunks periodically
      const processInterval = window.setInterval(async () => {
        if (!isListening || audioChunksRef.current.length === 0) return

        const chunks = [...audioChunksRef.current]
        audioChunksRef.current = []

        if (chunks.length > 0) {
          const combinedBlob = new Blob(chunks, { type: 'audio/webm' })
          await processAudioChunk(combinedBlob)
        }
      }, 3000) // Process every 3 seconds

      processingIntervalRef.current = processInterval
      setIsListening(true)
    } catch (err: any) {
      setError(err.message || 'Gagal mengakses mikrofon')
      setIsListening(false)
    }
  }, [transcriber, isListening, processAudioChunk])

  const stopListening = useCallback(() => {
    setIsListening(false)
    
    if (processingIntervalRef.current) {
      clearInterval(processingIntervalRef.current)
      processingIntervalRef.current = null
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }

    mediaRecorderRef.current = null

    // Process remaining chunks
    if (audioChunksRef.current.length > 0) {
      const chunks = [...audioChunksRef.current]
      audioChunksRef.current = []
      const combinedBlob = new Blob(chunks, { type: 'audio/webm' })
      processAudioChunk(combinedBlob)
    }
  }, [processAudioChunk])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (processingIntervalRef.current) {
        clearInterval(processingIntervalRef.current)
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  return {
    isListening,
    isProcessing: isProcessing || modelLoading,
    startListening,
    stopListening,
    error,
    loadingProgress
  }
}

