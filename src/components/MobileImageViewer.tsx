'use client'

import { useState, useRef, useEffect } from 'react'
import { X, Download, Share2, ZoomIn, ZoomOut, RotateCw } from 'lucide-react'
import { useGestures } from '@/hooks/useGestures'

interface MobileImageViewerProps {
  isOpen: boolean
  images: Array<{ url: string; width: number; height: number }>
  currentIndex: number
  onClose: () => void
  onNext: () => void
  onPrevious: () => void
}

export default function MobileImageViewer({
  isOpen,
  images,
  currentIndex,
  onClose,
  onNext,
  onPrevious
}: MobileImageViewerProps) {
  const [scale, setScale] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  const { bindGestures } = useGestures({
    onSwipeLeft: onNext,
    onSwipeRight: onPrevious,
    onSwipeUp: onClose,
    onPinch: (newScale: number) => {
      setScale(Math.max(0.5, Math.min(3, newScale)))
    },
    onDoubleTap: () => {
      setScale(scale === 1 ? 2 : 1)
      setPosition({ x: 0, y: 0 })
    }
  })

  useEffect(() => {
    if (isOpen && containerRef.current) {
      const cleanup = bindGestures(containerRef.current)
      return cleanup
    }
  }, [isOpen, bindGestures])

  useEffect(() => {
    // Reset transformations when image changes
    setScale(1)
    setRotation(0)
    setPosition({ x: 0, y: 0 })
  }, [currentIndex])

  useEffect(() => {
    // Prevent background scroll when viewer is open
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }

    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen])

  if (!isOpen || !images[currentIndex]) return null

  const currentImage = images[currentIndex]

  const handleZoomIn = () => {
    setScale(prev => Math.min(3, prev + 0.5))
  }

  const handleZoomOut = () => {
    setScale(prev => Math.max(0.5, prev - 0.5))
  }

  const handleRotate = () => {
    setRotation(prev => prev + 90)
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = currentImage.url
    link.download = `ai-generated-image-${currentIndex + 1}.jpg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'AI Generated Image',
          text: 'Check out this AI-generated image!',
          url: currentImage.url
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(currentImage.url)
      // Could show a toast notification here
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center">
      {/* Header Controls */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/50 to-transparent p-4 flex justify-between items-center">
        <div className="flex items-center space-x-2 text-white">
          <span className="text-sm font-medium">
            {currentIndex + 1} / {images.length}
          </span>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleDownload}
            className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <Download className="w-5 h-5 text-white" />
          </button>
          <button
            onClick={handleShare}
            className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <Share2 className="w-5 h-5 text-white" />
          </button>
          <button
            onClick={onClose}
            className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* Image Container */}
      <div
        ref={containerRef}
        className="relative w-full h-full flex items-center justify-center overflow-hidden"
      >
        <img
          ref={imageRef}
          src={currentImage.url}
          alt={`Generated image ${currentIndex + 1}`}
          className="max-w-none max-h-none transition-transform duration-200 ease-out"
          style={{
            transform: `scale(${scale}) rotate(${rotation}deg) translate(${position.x}px, ${position.y}px)`,
            transformOrigin: 'center'
          }}
          draggable={false}
        />
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/50 to-transparent p-4">
        <div className="flex justify-center items-center space-x-4">
          <button
            onClick={handleZoomOut}
            className="p-3 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <ZoomOut className="w-5 h-5 text-white" />
          </button>
          
          <div className="flex items-center space-x-2 px-4 py-2 bg-white/20 rounded-full">
            <span className="text-white text-sm font-medium">
              {Math.round(scale * 100)}%
            </span>
          </div>
          
          <button
            onClick={handleZoomIn}
            className="p-3 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <ZoomIn className="w-5 h-5 text-white" />
          </button>
          
          <button
            onClick={handleRotate}
            className="p-3 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <RotateCw className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Gesture Hints */}
        <div className="mt-3 text-center">
          <p className="text-white/70 text-xs">
            Swipe ← → to navigate • Pinch to zoom • Double-tap to reset • Swipe ↑ to close
          </p>
        </div>
      </div>

      {/* Navigation Indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {images.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex ? 'bg-white' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}