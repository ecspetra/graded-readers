import { matchPath, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useLayoutContext } from '../../context/LayoutContext'
import DefaultHeader from './DefaultHeader'
import { getRouteParamId } from './Header.utils'
import ReaderModeHeader from './ReaderModeHeader'

const Header = () => {
	const location = useLocation()
	const { sidebarWidth } = useLayoutContext()

	const isHidden = Boolean(matchPath(ROUTES.RESET_PASSWORD, location.pathname))
	if (isHidden) return null

	const readerBookId = getRouteParamId(location.pathname, ROUTES.READER_PAGE)
	if (readerBookId) {
		return <ReaderModeHeader bookId={readerBookId} sidebarWidth={sidebarWidth} />
	}

	return <DefaultHeader sidebarWidth={sidebarWidth} />
}

export default Header
