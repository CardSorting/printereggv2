'use client'

import { Sparkles, Zap } from 'lucide-react'

interface LoadingSpinnerProps {
  message?: string
  progress?: number
}

export default function LoadingSpinner({ message = "Creating magic...", progress }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center space-y-4 py-8">
      {/* Animated Icons */}
      <div className="relative">
        <div className="animate-spin duration-3000">
          <Sparkles className="w-12 h-12 text-purple-600" />
        </div>
        <div className="absolute inset-0 animate-ping">
          <Zap className="w-12 h-12 text-blue-600 opacity-30" />
        </div>
      </div>
      
      {/* Progress Bar */}
      {typeof progress === 'number' && (
        <div className="w-64 bg-gray-200 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-purple-600 to-blue-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
      
      {/* Loading Text */}
      <div className="text-center space-y-2">
        <p className="text-lg font-semibold text-gray-700 animate-pulse">
          {message}
        </p>
        <div className="flex space-x-1 justify-center">
          <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}