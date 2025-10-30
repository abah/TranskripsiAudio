import { useState, useEffect, useRef } from 'react'
import TranscriptionPanel from './components/TranscriptionPanel'
import Controls from './components/Controls'
import LanguageSelector from './components/LanguageSelector'

export type Language = 'id-ID' | 'en-US'

function App() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState<string[]>([])
  const [currentLanguage, setCurrentLanguage] = useState<Language>('id-ID')
  const recognitionRef = useRef<any>(null)
  const finalTranscriptRef = useRef<string>('')

  useEffect(() => {
    // Check browser support
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
    
    if (!SpeechRecognition) {
      alert('Browser Anda tidak mendukung Web Speech API. Silakan gunakan Chrome, Edge, atau Safari.')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = currentLanguage

    recognition.onresult = (event: any) => {
      let interimTranscript = ''
      let finalTranscript = finalTranscriptRef.current

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        } else {
          interimTranscript += transcript
        }
      }

      finalTranscriptRef.current = finalTranscript
      
      // Keep all final transcripts and show interim
      const finalParts = finalTranscript.split('.').filter(t => t.trim())
      if (interimTranscript.trim()) {
        setTranscript([...finalParts, interimTranscript])
      } else {
        setTranscript(finalParts)
      }
    }

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      if (event.error === 'no-speech') {
        // Auto restart if no speech detected
        if (isListening) {
          recognition.start()
        }
      } else if (event.error === 'audio-capture') {
        alert('Tidak dapat mengakses mikrofon. Pastikan mikrofon diizinkan.')
        setIsListening(false)
      } else if (event.error === 'not-allowed') {
        alert('Akses mikrofon tidak diizinkan. Silakan izinkan akses mikrofon.')
        setIsListening(false)
      }
    }

    recognition.onend = () => {
      if (isListening) {
        // Auto restart if still listening
        recognition.start()
      }
    }

    recognitionRef.current = recognition

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [currentLanguage])

  useEffect(() => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.lang = currentLanguage
      recognitionRef.current.start()
    } else if (!isListening && recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }, [isListening, currentLanguage])

  const handleStart = () => {
    setIsListening(true)
    finalTranscriptRef.current = ''
    setTranscript([])
  }

  const handleStop = () => {
    setIsListening(false)
  }

  const handleClear = () => {
    setTranscript([])
    finalTranscriptRef.current = ''
  }

  const handleCopy = () => {
    const text = transcript.join(' ')
    navigator.clipboard.writeText(text)
    alert('Transkripsi disalin ke clipboard!')
  }

  const handleSave = () => {
    const text = transcript.join(' ')
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `transkripsi-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-700 mb-2">
            🎤 Transkripsi Audio Live
          </h1>
          <p className="text-gray-600 text-lg">
            Konversi audio menjadi teks secara real-time
          </p>
        </header>
        
        <main className="space-y-6">
          <LanguageSelector
            currentLanguage={currentLanguage}
            onLanguageChange={setCurrentLanguage}
            disabled={isListening}
          />
          
          <Controls
            isListening={isListening}
            onStart={handleStart}
            onStop={handleStop}
            onClear={handleClear}
            onCopy={handleCopy}
            onSave={handleSave}
          />
          
          <TranscriptionPanel transcript={transcript} />
        </main>
      </div>
    </div>
  )
}

export default App
