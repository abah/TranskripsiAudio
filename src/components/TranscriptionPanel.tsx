interface TranscriptionPanelProps {
  transcript: string[]
}

export default function TranscriptionPanel({ transcript }: TranscriptionPanelProps) {
  if (transcript.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-12 text-center">
        <div className="text-gray-400 text-lg mb-2">
          📝 Transkripsi akan muncul di sini
        </div>
        <p className="text-gray-500 text-sm">
          Klik "Mulai Transkripsi" untuk memulai
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Transkripsi</h2>
        <span className="text-sm text-gray-500">
          {transcript.length} bagian
        </span>
      </div>
      
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {transcript.map((text, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border-l-4 ${
              index === transcript.length - 1
                ? 'bg-blue-50 border-blue-400'
                : 'bg-gray-50 border-gray-300'
            }`}
          >
            {index === transcript.length - 1 && (
              <span className="text-xs text-blue-600 font-medium mb-1 block">
                Sedang mengetik...
              </span>
            )}
            <p className="text-gray-800 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

