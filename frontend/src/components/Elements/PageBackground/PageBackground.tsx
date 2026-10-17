import { useLocation } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useThemeContext } from '../../../context/ThemeContext'

const PageBackground = () => {
	const { isLightTheme } = useThemeContext()
	const location = useLocation()

	const backgroundTypeOne = isLightTheme ? 'bg-light_gray' : 'bg-rich_black'
	// const backgroundTypeTwo = isLightTheme
	// 	? 'bg-[radial-gradient(circle_at_40%_0%,rgba(var(--color-light-blue),0.1),transparent_50%),radial-gradient(circle_at_30%_90%,rgba(var(--color-sunset-glow),0.1),transparent_60%),radial-gradient(circle_at_80%_100%,rgba(var(--color-royal-lilac),0.1),transparent_70%)]'
	// 	: 'bg-rich_black'

	const getBackgroundType = () => {
		const path = location.pathname

		if (path === ROUTES.HOME) return backgroundTypeOne
		if (path === ROUTES.LIBRARY) return backgroundTypeOne
		if (path === ROUTES.VOCABULARY) return backgroundTypeOne
		if (path === ROUTES.AUTH) return backgroundTypeOne
		if (path === ROUTES.ADD_BOOK) return backgroundTypeOne
		if (path === ROUTES.PROFILE) return backgroundTypeOne
		if (path === ROUTES.RESET_PASSWORD) return backgroundTypeOne

		if (path.startsWith('/books/')) return backgroundTypeOne
		if (path.startsWith('/reader/')) return backgroundTypeOne

		if (path === ROUTES.VERIFY_EMAIL) return backgroundTypeOne
		if (path === ROUTES.VERIFY_EMAIL_CALLBACK) return backgroundTypeOne
		if (path === ROUTES.UPGRADE_TO_PRO) return backgroundTypeOne
		if (path === ROUTES.BUY_CREDITS) return backgroundTypeOne

		return backgroundTypeOne
	}

	return (
		<span
			className={`${getBackgroundType()} w-full min-h-screen h-full fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`}
		/>
	)
}

export default PageBackground
