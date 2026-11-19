import { useSyncExternalStore } from 'react'

// Совпадает с брейкпоинтом lg в Tailwind: шире — сайдбар сбоку, уже — выезжающее меню
const DESKTOP_QUERY = '(min-width: 1024px)'

const subscribe = (onChange: () => void) => {
	const media = window.matchMedia(DESKTOP_QUERY)
	media.addEventListener('change', onChange)
	return () => media.removeEventListener('change', onChange)
}

export const useIsDesktop = () =>
	useSyncExternalStore(
		subscribe,
		() => window.matchMedia(DESKTOP_QUERY).matches,
		() => true,
	)
