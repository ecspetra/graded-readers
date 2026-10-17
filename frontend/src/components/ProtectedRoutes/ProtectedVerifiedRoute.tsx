import { type JSX } from 'react'
import { Navigate } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import Loader from '../Elements/SVGElements/Loader'

interface ProtectedVerifiedRouteProps {
	children: JSX.Element
}

const ProtectedVerifiedRoute: React.FC<ProtectedVerifiedRouteProps> = ({ children }) => {
	const { user, isVerifiedUser, isLoading } = useAuth()

	if (isLoading)
		return (
			<Loader classNames="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full" />
		)

	if (!user) return <Navigate to={ROUTES.AUTH} replace />

	if (!isVerifiedUser) return <Navigate to={ROUTES.VERIFY_EMAIL} replace />

	return children
}

export default ProtectedVerifiedRoute
