import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
	changePasswordApi,
	getSessionApi,
	loginApi,
	logoutApi,
	requestPasswordResetApi,
	resetPasswordApi,
	signupApi,
	verifyEmailApi,
} from '../api/auth'
import { deleteAccountApi, getAccountApi, updateAccountApi } from '../api/users'
import type { AuthResponse, ChangePasswordFormValues, EditProfileFormValues } from '../types/auth'

const SESSION_QUERY_KEY = ['auth', 'session']
export const ACCOUNT_QUERY_KEY = ['auth', 'account']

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

	// Другой пользователь — другие книги, избранное и словарь: старый кэш выбрасываем
	const setNewSession = (response: AuthResponse) => {
		queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth' })
		queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY })
		setSession(response)
	}

	const user = session?.meta?.isAuthenticated ? (session.data.user ?? null) : null

	const login = useMutation({ mutationFn: loginApi, onSuccess: setNewSession })

	const signup = useMutation({ mutationFn: signupApi, onSuccess: setNewSession })

	const logout = useMutation({
		mutationFn: logoutApi,
		onSuccess: (response) => {
			queryClient.clear()
			setSession(response)
		},
	})

	const forgotPassword = useMutation({ mutationFn: requestPasswordResetApi })

	const resetPassword = useMutation({ mutationFn: resetPasswordApi, onSuccess: setNewSession })

	const verifyEmail = useMutation({ mutationFn: verifyEmailApi, onSuccess: setNewSession })

	// Профиль, лимит бесплатных конвертаций и статистика — GET /api/users/me/
	const { data: account } = useQuery({
		queryKey: ACCOUNT_QUERY_KEY,
		queryFn: getAccountApi,
		enabled: Boolean(user),
		staleTime: 30_000,
	})

	const setAccount = (next: Awaited<ReturnType<typeof getAccountApi>>) =>
		queryClient.setQueryData(ACCOUNT_QUERY_KEY, next)

	const [displayFirstName = '', ...displayLastNameParts] = (user?.display ?? '').split(' ')
	const firstName = account?.firstName ?? displayFirstName
	const lastName = account?.lastName ?? displayLastNameParts.join(' ')

	const changePassword = useMutation({
		mutationFn: (values: ChangePasswordFormValues) =>
			changePasswordApi({ currentPassword: values.currentPassword, newPassword: values.password }),
	})

	const updateProfile = useMutation({
		mutationFn: updateAccountApi,
		onSuccess: (next) => {
			setAccount(next)
			// Имя в шапке берётся из сессии allauth
			queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
		},
	})

	const deleteAccount = useMutation({
		mutationFn: deleteAccountApi,
		onSuccess: () => {
			queryClient.clear()
			queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
		},
	})

	const conversionsLimit = account?.conversionsLimit ?? 0
	const conversionsLeft = account?.conversionsLeft ?? 0

	return {
		user,
		firstName,
		lastName,
		email: user?.email ?? '',
		isLoading,
		// С ACCOUNT_EMAIL_VERIFICATION = "mandatory" allauth не пускает в сессию без подтверждённой почты
		isVerifiedUser: Boolean(user),
		account,
		isAccountLoaded: Boolean(account),
		conversionsLimit,
		conversionsLeft,
		// Пока аккаунт не загружен, не считаем лимит исчерпанным
		isOutOfConversions: Boolean(account) && conversionsLeft === 0,
		changePassword: async (values: ChangePasswordFormValues) => {
			await changePassword.mutateAsync(values)
		},
		updateProfile: async (values: EditProfileFormValues) => {
			await updateProfile.mutateAsync(values)
		},
		deleteAccount: deleteAccount.mutateAsync,
		login: login.mutateAsync,
		signup: signup.mutateAsync,
		logout: logout.mutateAsync,
		forgotPassword: forgotPassword.mutateAsync,
		resetPassword: resetPassword.mutateAsync,
		verifyEmail: verifyEmail.mutateAsync,
	}
}
