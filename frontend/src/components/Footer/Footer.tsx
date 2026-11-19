import { matchPath, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'

const Footer: React.FC = () => {
	const location = useLocation()

	// В читалке и на странице сброса пароля футер не нужен
	const isHidden =
		Boolean(matchPath(ROUTES.RESET_PASSWORD, location.pathname)) ||
		Boolean(matchPath(ROUTES.READER_PAGE, location.pathname))

	if (isHidden) return null

	return (
		<footer className="relative flex justify-center items-center px-4 py-2 w-full h-12">
			<span className="text-ink-muted text-xs">© {new Date().getFullYear()} Graded Readers</span>
		</footer>
	)
}

export default Footer
