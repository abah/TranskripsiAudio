import { Language } from '../App'

interface LanguageSelectorProps {
  currentLanguage: Language
  onLanguageChange: (lang: Language) => void
  disabled: boolean
}

export default function LanguageSelector({
  currentLanguage,
  onLanguageChange,
  disabled
}: LanguageSelectorProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Pilih Bahasa
      </label>
      <div className="flex gap-4">
        <button
          onClick={() => onLanguageChange('id-ID')}
          disabled={disabled}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            currentLanguage === 'id-ID'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          🇮🇩 Bahasa Indonesia
        </button>
        <button
          onClick={() => onLanguageChange('en-US')}
          disabled={disabled}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            currentLanguage === 'en-US'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          🇺🇸 English
        </button>
      </div>
    </div>
  )
}

