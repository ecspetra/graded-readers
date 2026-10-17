import { useEffect, useState } from 'react'

export const useIsScrolledPastTop = (threshold = 0): boolean => {
	const [isScrolledPastTop, setIsScrolledPastTop] = useState(() => window.scrollY > threshold)

	useEffect(() => {
		const handleScroll = () => setIsScrolledPastTop(window.scrollY > threshold)

		handleScroll()
		window.addEventListener('scroll', handleScroll, { passive: true })
		return () => window.removeEventListener('scroll', handleScroll)
	}, [threshold])

	return isScrolledPastTop
}
