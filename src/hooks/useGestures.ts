'use client'

import { useEffect, useCallback, useRef } from 'react'

interface GestureHandlers {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
  onPinch?: (scale: number) => void
  onDoubleTap?: () => void
  onLongPress?: () => void
}

interface TouchPosition {
  x: number
  y: number
}

export function useGestures(handlers: GestureHandlers) {
  const startPos = useRef<TouchPosition>({ x: 0, y: 0 })
  const currentPos = useRef<TouchPosition>({ x: 0, y: 0 })
  const initialDistance = useRef<number>(0)
  const longPressTimer = useRef<NodeJS.Timeout>()
  const doubleTapTimer = useRef<NodeJS.Timeout>()
  const lastTapTime = useRef<number>(0)

  const getDistance = useCallback((touch1: Touch, touch2: Touch): number => {
    const dx = touch1.clientX - touch2.clientX
    const dy = touch1.clientY - touch2.clientY
    return Math.sqrt(dx * dx + dy * dy)
  }, [])

  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0]
    startPos.current = { x: touch.clientX, y: touch.clientY }
    currentPos.current = { x: touch.clientX, y: touch.clientY }

    // Handle pinch gesture
    if (e.touches.length === 2) {
      initialDistance.current = getDistance(e.touches[0], e.touches[1])
    }

    // Handle long press
    if (handlers.onLongPress) {
      longPressTimer.current = setTimeout(() => {
        handlers.onLongPress?.()
      }, 500)
    }

    // Handle double tap
    const currentTime = Date.now()
    const timeDiff = currentTime - lastTapTime.current
    
    if (timeDiff < 300 && timeDiff > 50) {
      if (doubleTapTimer.current) {
        clearTimeout(doubleTapTimer.current)
      }
      handlers.onDoubleTap?.()
    } else {
      doubleTapTimer.current = setTimeout(() => {
        // Single tap logic here if needed
      }, 300)
    }
    
    lastTapTime.current = currentTime
  }, [handlers, getDistance])

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
    }

    const touch = e.touches[0]
    currentPos.current = { x: touch.clientX, y: touch.clientY }

    // Handle pinch gesture
    if (e.touches.length === 2 && handlers.onPinch) {
      const currentDistance = getDistance(e.touches[0], e.touches[1])
      const scale = currentDistance / initialDistance.current
      handlers.onPinch(scale)
    }
  }, [handlers, getDistance])

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
    }

    const deltaX = currentPos.current.x - startPos.current.x
    const deltaY = currentPos.current.y - startPos.current.y
    const absDeltaX = Math.abs(deltaX)
    const absDeltaY = Math.abs(deltaY)

    // Minimum swipe distance
    const minSwipeDistance = 50

    if (Math.max(absDeltaX, absDeltaY) > minSwipeDistance) {
      if (absDeltaX > absDeltaY) {
        // Horizontal swipe
        if (deltaX > 0) {
          handlers.onSwipeRight?.()
        } else {
          handlers.onSwipeLeft?.()
        }
      } else {
        // Vertical swipe
        if (deltaY > 0) {
          handlers.onSwipeDown?.()
        } else {
          handlers.onSwipeUp?.()
        }
      }
    }
  }, [handlers])

  const bindGestures = useCallback((element: HTMLElement | null) => {
    if (!element) return

    element.addEventListener('touchstart', handleTouchStart, { passive: false })
    element.addEventListener('touchmove', handleTouchMove, { passive: false })
    element.addEventListener('touchend', handleTouchEnd, { passive: false })

    return () => {
      element.removeEventListener('touchstart', handleTouchStart)
      element.removeEventListener('touchmove', handleTouchMove)
      element.removeEventListener('touchend', handleTouchEnd)
    }
  }, [handleTouchStart, handleTouchMove, handleTouchEnd])

  return { bindGestures }
}