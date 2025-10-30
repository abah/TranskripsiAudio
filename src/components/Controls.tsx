interface ControlsProps {
  isListening: boolean
  onStart: () => void
  onStop: () => void
  onClear: () => void
  onCopy: () => void
  onSave: () => void
}

export default function Controls({
  isListening,
  onStart,
  onStop,
  onClear,
  onCopy,
  onSave
}: ControlsProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex flex-wrap gap-4 justify-center">
        {!isListening ? (
          <button
            onClick={onStart}
            className="px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
          >
            <span className="w-3 h-3 bg-white rounded-full"></span>
            Mulai Transkripsi
          </button>
        ) : (
          <button
            onClick={onStop}
            className="px-8 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-all shadow-md hover:shadow-lg flex items-center gap-2 animate-pulse"
          >
            <span className="w-3 h-3 bg-white rounded-full"></span>
            Hentikan Transkripsi
          </button>
        )}
        
        <button
          onClick={onClear}
          disabled={isListening}
          className={`px-6 py-3 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-all shadow-md hover:shadow-lg ${
            isListening ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Hapus
        </button>
        
        <button
          onClick={onCopy}
          disabled={isListening}
          className={`px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-all shadow-md hover:shadow-lg ${
            isListening ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Salin
        </button>
        
        <button
          onClick={onSave}
          disabled={isListening}
          className={`px-6 py-3 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600 transition-all shadow-md hover:shadow-lg ${
            isListening ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Simpan
        </button>
      </div>
      
      {isListening && (
        <div className="mt-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-full">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-ping"></span>
            <span className="text-sm font-medium">Mendengarkan...</span>
          </div>
        </div>
      )}
    </div>
  )
}

