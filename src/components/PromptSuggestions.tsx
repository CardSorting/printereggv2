'use client'

import { useState } from 'react'
import { Wand2, RefreshCw } from 'lucide-react'

interface PromptSuggestionsProps {
  onSelectPrompt: (prompt: string) => void
  currentPrompt: string
}

const promptCategories = {
  style: [
    'Make it look vintage and aged',
    'Transform into a watercolor painting',
    'Convert to black and white film noir style',
    'Apply cyberpunk neon aesthetic',
    'Create a minimalist line art version'
  ],
  effects: [
    'Add magical sparkles and glowing effects',
    'Create a dreamy soft focus blur',
    'Add dramatic lighting and shadows',
    'Apply a golden hour warm glow',
    'Create a mirror reflection effect'
  ],
  objects: [
    'Add colorful butterflies flying around',
    'Place a rainbow in the background',
    'Add floating bubbles everywhere',
    'Include blooming flowers in the scene',
    'Add falling autumn leaves'
  ],
  atmosphere: [
    'Make it look like a snowy winter scene',
    'Transform into a sunny summer day',
    'Create a moody rainy atmosphere',
    'Add a sunset/sunrise backdrop',
    'Make it look futuristic and sci-fi'
  ]
}

export default function PromptSuggestions({ onSelectPrompt, currentPrompt }: PromptSuggestionsProps) {
  const [activeCategory, setActiveCategory] = useState<keyof typeof promptCategories>('style')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const refreshSuggestions = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 500)
  }

  const handlePromptSelect = (prompt: string) => {
    if (currentPrompt && currentPrompt.trim()) {
      onSelectPrompt(`${currentPrompt}, ${prompt.toLowerCase()}`)
    } else {
      onSelectPrompt(prompt)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Wand2 className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-medium text-gray-700">Quick Suggestions</span>
        </div>
        <button
          onClick={refreshSuggestions}
          className={`p-1 text-gray-500 hover:text-purple-600 transition-colors ${
            isRefreshing ? 'animate-spin' : ''
          }`}
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
        {Object.keys(promptCategories).map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category as keyof typeof promptCategories)}
            className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all capitalize ${
              activeCategory === category
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-600 hover:text-purple-600'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Suggestions Grid */}
      <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto">
        {promptCategories[activeCategory].map((suggestion, index) => (
          <button
            key={`${activeCategory}-${index}`}
            onClick={() => handlePromptSelect(suggestion)}
            className={`text-left p-3 text-sm bg-white border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 transform hover:scale-[1.02] ${
              isRefreshing ? 'animate-pulse' : ''
            }`}
          >
            <span className="text-gray-700">{suggestion}</span>
          </button>
        ))}
      </div>

      {/* Popular combinations hint */}
      <div className="text-xs text-gray-500 text-center">
        💡 Tip: Combine multiple suggestions for unique results!
      </div>
    </div>
  )
}