import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
	getSessionApi,
	loginApi,
	logoutApi,
	requestPasswordResetApi,
	resetPasswordApi,
	signupApi,
	verifyEmailApi,
} from '../api/auth'
import { MOCK_USER, demoDelay } from '../mocks/demoData'
import type { AuthResponse, ChangePasswordFormValues, EditProfileFormValues } from '../types/auth'

const SESSION_QUERY_KEY = ['auth', 'session']

export const useAuth = () => {
	const queryClient = useQueryClient()

	const { data: session, isLoading } = useQuery({
		queryKey: SESSION_QUERY_KEY,
		queryFn: getSessionApi,
		retry: false,
		staleTime: Infinity,
	})

	// Ответ allauth на login/signup/logout/verify — это новое состояние сессии,
	// поэтому кладём его в кэш напрямую, без повторного GET /auth/session.
	const setSession = (response: AuthResponse) =>
		queryClient.setQueryData(SESSION_QUERY_KEY, response)

	const user = session?.meta?.isAuthenticated ? (session.data.user ?? null) : null

	const login = useMutation({ mutationFn: loginApi, onSuccess: setSession })

	const signup = useMutation({ mutationFn: signupApi, onSuccess: setSession })

	const logout = useMutation({
		mutationFn: logoutApi,
		onSuccess: (response) => {
			queryClient.clear()
			setSession(response)
		},
	})

	const forgotPassword = useMutation({ mutationFn: requestPasswordResetApi })

	const resetPassword = useMutation({ mutationFn: resetPasswordApi, onSuccess: setSession })

	const verifyEmail = useMutation({ mutationFn: verifyEmailApi, onSuccess: setSession })

	// Профиль, подписка и кредиты на бэкенде пока не реализованы: значения ниже — демо-данные,
	// а изменения профиля и пароля никуда не отправляются.
	const [firstName = '', ...lastNameParts] = (user?.display ?? '').split(' ')
	const lastName = lastNameParts.join(' ')

	const changePassword = useMutation({
		mutationFn: async (values: ChangePasswordFormValues) => {
			void values
			await demoDelay()
		},
	})

	const updateProfile = useMutation({
		mutationFn: async (values: EditProfileFormValues) => {
			void values
			await demoDelay()
		},
	})

	return {
		user,
		firstName,
		lastName,
		email: user?.email ?? '',
		isLoading,
		// С ACCOUNT_EMAIL_VERIFICATION = "mandatory" allauth не пускает в сессию без подтверждённой почты
		isVerifiedUser: Boolean(user),
		isProSubscribed: false,
		isOutOfCredits: false,
		creditsLeft: MOCK_USER.creditsLeft,
		freeConversionsLeft: MOCK_USER.freeConversionsLeft,
		changePassword: changePassword.mutateAsync,
		updateProfile: updateProfile.mutateAsync,
		login: login.mutateAsync,
		signup: signup.mutateAsync,
		logout: logout.mutateAsync,
		forgotPassword: forgotPassword.mutateAsync,
		resetPassword: resetPassword.mutateAsync,
		verifyEmail: verifyEmail.mutateAsync,
	}
}
