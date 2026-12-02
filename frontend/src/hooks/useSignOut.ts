import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
import { useAuth } from './useAuth'
import { useToastApi } from './useToastApi'

export const useSignOut = () => {
	const { logout } = useAuth()
	const navigate = useNavigate()
	const { toast } = useToastApi()

	return async () => {
		try {
			await logout()
			void navigate(ROUTES.AUTH)
		} catch {
			toast.error('Could not sign out. Please try again.')
		}
	}
}
