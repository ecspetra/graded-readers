import { type JSX, useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { getBookApi } from '../../api/books'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import Loader from '../Elements/SVGElements/Loader'

interface ProtectedReaderRouteProps {
	children: JSX.Element
}

const ProtectedReaderRoute: React.FC<ProtectedReaderRouteProps> = ({ children }) => {
	const { bookId } = useParams<{ bookId: string }>()
	const [isLoading, setIsLoading] = useState(true)
	const [isOwner, setIsOwner] = useState(false)
	const { user, isLoading: isAuthLoading } = useAuth()

	useEffect(() => {
		const checkOwnership = async () => {
			if (!user || !bookId) return
			try {
				await getBookApi(bookId)
				setIsOwner(true)
			} catch {
				setIsOwner(false)
			} finally {
				setIsLoading(false)
			}
		}
		checkOwnership()
	}, [bookId, user])

	if (isAuthLoading)
		return (
			<Loader classNames="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full" />
		)

	if (!user) return <Navigate to={ROUTES.AUTH} replace />

	if (isLoading)
		return (
			<Loader classNames="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full" />
		)

	if (!isOwner) return <Navigate to={ROUTES.NOT_FOUND} replace />

	return children
}

export default ProtectedReaderRoute
