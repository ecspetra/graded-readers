import { type TouchEvent, useRef } from 'react'

interface UseSwipeOptions {
	onSwipeLeft?: () => void
	onSwipeRight?: () => void
	minDistance?: number
}

export const useSwipe = ({ onSwipeLeft, onSwipeRight, minDistance = 60 }: UseSwipeOptions) => {
	const startRef = useRef<{ x: number; y: number } | null>(null)

	const onTouchStart = (event: TouchEvent) => {
		const touch = event.touches[0]
		startRef.current =
			touch && event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
	}

	const onTouchEnd = (event: TouchEvent) => {
		const start = startRef.current
		const touch = event.changedTouches[0]
		startRef.current = null
		if (!start || !touch || window.getSelection()?.toString()) return

		const deltaX = touch.clientX - start.x
		const deltaY = touch.clientY - start.y
		if (Math.abs(deltaX) < minDistance || Math.abs(deltaX) < Math.abs(deltaY) * 1.5) return

		if (deltaX < 0) onSwipeLeft?.()
		else onSwipeRight?.()
	}

	return { onTouchStart, onTouchEnd }
}
