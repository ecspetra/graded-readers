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
import { authQueryKeys } from '../api/queryKeys'
import { deleteAccountApi, getAccountApi, updateAccountApi } from '../api/users'
import type { AuthResponse, ChangePasswordFormValues, EditProfileFormValues } from '../types/auth'

export type AuthState = ReturnType<typeof useAuth>

const SESSION_QUERY_KEY = authQueryKeys.session
const ACCOUNT_QUERY_KEY = authQueryKeys.account

export const useAuth = () => {
	const queryClient = useQueryClient()

	const { data: session, isLoading } = useQuery({
		queryKey: SESSION_QUERY_KEY,
		queryFn: getSessionApi,
		retry: false,
		staleTime: Infinity,
	})

	const setSession = (response: AuthResponse) =>
		queryClient.setQueryData(SESSION_QUERY_KEY, response)

	const setNewSession = (response: AuthResponse) => {
		queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth' })
		queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY })
		setSession(response)
	}

	const resetSession = async () => {
		queryClient.clear()
		await queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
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

	const { data: account } = useQuery({
		queryKey: ACCOUNT_QUERY_KEY,
		queryFn: getAccountApi,
		enabled: Boolean(user),
		staleTime: 30_000,
	})

	const setAccount = (next: Awaited<ReturnType<typeof getAccountApi>>) =>
		queryClient.setQueryData(ACCOUNT_QUERY_KEY, next)

	const [displayFirstName = '', ...displayLastNameParts] = (user?.display ?? '').trim().split(/\s+/)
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
			void queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY })
		},
	})

	const deleteAccount = useMutation({
		mutationFn: deleteAccountApi,
		onSuccess: resetSession,
	})

	const conversionsLimit = account?.conversionsLimit ?? 0
	const conversionsLeft = account?.conversionsLeft ?? 0

	return {
		user,
		firstName,
		lastName,
		email: user?.email ?? '',
		isLoading,
		isVerifiedUser: Boolean(user),
		account,
		isAccountLoaded: Boolean(account),
		conversionsLimit,
		conversionsLeft,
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
