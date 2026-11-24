import { useNavigate } from 'react-router-dom'
import { useToastApi } from '../api/toast-api'
import { ROUTES } from '../constants/routes'
import { useAuth } from './useAuth'

export const useSignOut = () => {
	const { logout } = useAuth()
	const navigate = useNavigate()
	const { toast } = useToastApi()

	return async () => {
		try {
			await logout()
		} catch {
			toast.error('Could not sign out. Please try again.')
			return
		}
		void navigate(ROUTES.AUTH)
	}
}
