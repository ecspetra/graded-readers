import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
	window.addEventListener('scroll', onChange, { passive: true })
	return () => window.removeEventListener('scroll', onChange)
}

export const useIsScrolledPastTop = (threshold = 0) =>
	useSyncExternalStore(
		subscribe,
		() => window.scrollY > threshold,
		() => false,
	)
