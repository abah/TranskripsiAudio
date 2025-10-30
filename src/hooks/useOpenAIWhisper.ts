import { useState, useEffect, useRef, useCallback } from 'react'

interface UseOpenAIWhisperOptions {
  language: 'id' | 'en'
  onTranscript: (text: string) => void
  apiKey: string
}

interface UseOpenAIWhisperReturn {
  isListening: boolean
  isProcessing: boolean
  startListening: () => Promise<void>
  stopListening: () => void
  error: string | null
}

export function useOpenAIWhisper({ 
  language, 
  onTranscript, 
  apiKey 
}: UseOpenAIWhisperOptions): UseOpenAIWhisperReturn {
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const processingIntervalRef = useRef<number | null>(null)
  const isListeningRef = useRef<boolean>(false)

  const transcribeAudio = useCallback(async (audioBlob: Blob) => {
    try {
      setIsProcessing(true)
      setError(null)

      // Convert blob to File
      const audioFile = new File([audioBlob], 'audio.webm', { type: 'audio/webm' })
      
      // Create FormData
      const formData = new FormData()
      formData.append('file', audioFile)
      formData.append('model', 'whisper-1')
      formData.append('language', language)

      // Call OpenAI API
      const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.text) {
        const text = result.text.trim()
        if (text) {
          onTranscript(text)
        }
      }
    } catch (err: any) {
      console.error('OpenAI transcription error:', err)
      setError(err.message || 'Error saat transkripsi')
    } finally {
      setIsProcessing(false)
    }
  }, [language, onTranscript, apiKey])

  const startListening = useCallback(async () => {
    try {
      if (!apiKey) {
        setError('API key OpenAI tidak ditemukan. Silakan masukkan API key.')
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
        if (!isListeningRef.current || audioChunksRef.current.length === 0) return

        const chunks = [...audioChunksRef.current]
        audioChunksRef.current = []

        if (chunks.length > 0) {
          const combinedBlob = new Blob(chunks, { type: 'audio/webm' })
          await transcribeAudio(combinedBlob)
        }
      }, 3000) // Process every 3 seconds

      processingIntervalRef.current = processInterval
      isListeningRef.current = true
      setIsListening(true)
    } catch (err: any) {
      setError(err.message || 'Gagal mengakses mikrofon')
      isListeningRef.current = false
      setIsListening(false)
    }
  }, [transcribeAudio, apiKey])

  const stopListening = useCallback(() => {
    isListeningRef.current = false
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
      transcribeAudio(combinedBlob)
    }
  }, [transcribeAudio])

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
    isProcessing,
    startListening,
    stopListening,
    error
  }
}

