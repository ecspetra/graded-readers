import { type JSX } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { useBookQuery } from '../../hooks/useBookQuery'
import Loader from '../Elements/SVGElements/Loader'

interface ProtectedReaderRouteProps {
	children: JSX.Element
}

const CENTERED_LOADER =
	'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full'

// Читалка — для вошедших (словарь и прогресс сохраняются в аккаунт) и только для
// доступных книг: своих и каталога. Чужая книга отвечает 404
const ProtectedReaderRoute: React.FC<ProtectedReaderRouteProps> = ({ children }) => {
	const { bookId } = useParams<{ bookId: string }>()
	const { user, isLoading: isAuthLoading } = useAuth()
	const { data: book, isLoading: isBookLoading } = useBookQuery(user ? bookId : null)

	if (isAuthLoading) return <Loader classNames={CENTERED_LOADER} />
	if (!user) return <Navigate to={ROUTES.AUTH} replace />
	if (isBookLoading) return <Loader classNames={CENTERED_LOADER} />
	if (!book) return <Navigate to={ROUTES.NOT_FOUND} replace />

	return children
}

export default ProtectedReaderRoute
