import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Every navigation, including Back/Forward, opens the new page from the top
const ScrollToTop = () => {
	const { pathname, search } = useLocation()

	useLayoutEffect(() => {
		if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
	}, [])

	useLayoutEffect(() => {
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
	}, [pathname, search])

	return null
}

export default ScrollToTop
