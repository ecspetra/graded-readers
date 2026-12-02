import { Navigate, Outlet, useParams } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { useBookQuery } from '../../hooks/useBookQuery'
import PageLoader from '../Elements/SVGElements/PageLoader'
import NotFound from '../../pages/NotFound'

const ProtectedReaderRoute = () => {
	const { bookId } = useParams<{ bookId: string }>()
	const { user, isLoading: isAuthLoading } = useAuth()
	const { data: book, isLoading: isBookLoading } = useBookQuery(user ? bookId : null)

	if (isAuthLoading || isBookLoading) return <PageLoader isCentered />
	if (!user) return <Navigate to={ROUTES.AUTH} replace />
	if (!book) return <NotFound />

	return <Outlet />
}

export default ProtectedReaderRoute
