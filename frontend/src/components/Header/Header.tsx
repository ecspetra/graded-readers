import { useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import DefaultHeader from './DefaultHeader'
import { doesPathMatchRoute, getRouteParam } from './Header.utils'
import ReaderModeHeader from './ReaderModeHeader'

const Header = () => {
	const { pathname } = useLocation()

	if (doesPathMatchRoute(pathname, ROUTES.RESET_PASSWORD)) return null

	const readerBookId = getRouteParam(pathname, ROUTES.READER_PAGE)
	return readerBookId ? <ReaderModeHeader bookId={readerBookId} /> : <DefaultHeader />
}

export default Header
