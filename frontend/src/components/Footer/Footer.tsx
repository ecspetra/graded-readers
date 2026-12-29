import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { doesPathMatchRoute } from '../Header/Header.utils'

const HIDDEN_ON = [ROUTES.RESET_PASSWORD, ROUTES.READER_PAGE]

const Footer = () => {
	const { pathname } = useLocation()

	if (HIDDEN_ON.some((route) => doesPathMatchRoute(pathname, route))) return null

	return (
		<footer className="relative flex justify-center items-center gap-3 px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] w-full h-12">
			<span className="text-ink-muted text-xs">© {new Date().getFullYear()} Graded Readers</span>
			<Link to={ROUTES.ABOUT} className="text-xs">
				About
			</Link>
		</footer>
	)
}

export default Footer
