import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import PageLoader from '../Elements/SVGElements/PageLoader'

const ProtectedVerifiedRoute = () => {
	const { user, isVerifiedUser, isLoading } = useAuth()

	if (isLoading) return <PageLoader isCentered />
	if (!user) return <Navigate to={ROUTES.AUTH} replace />
	if (!isVerifiedUser) return <Navigate to={ROUTES.VERIFY_EMAIL} replace />

	return <Outlet />
}

export default ProtectedVerifiedRoute
