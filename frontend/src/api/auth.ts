import { isAxiosError } from 'axios'
import type { ApiErrorResponse, AuthResponse, LoginFormValues } from '../types/auth'
import { authApi } from './axios'

// 401 у allauth headless — это не ошибка, а «пользователь не вошёл»: в ответе
// лежат flows, например verify_email с isPending после регистрации.
const authStatusOptions = {
	validateStatus: (status: number) => status === 200 || status === 401,
}

export const getSessionApi = async () => {
	const response = await authApi.get<AuthResponse>('/auth/session', authStatusOptions)
	return response.data
}

export const loginApi = async (data: LoginFormValues) => {
	const response = await authApi.post<AuthResponse>('/auth/login', data, authStatusOptions)
	return response.data
}

export const signupApi = async (data: {
	email: string
	password: string
	firstName: string
	lastName: string
}) => {
	const response = await authApi.post<AuthResponse>('/auth/signup', data, authStatusOptions)
	return response.data
}

export const logoutApi = async () => {
	const response = await authApi.delete<AuthResponse>('/auth/session', authStatusOptions)
	return response.data
}

export const requestPasswordResetApi = async (email: string) => {
	const response = await authApi.post('/auth/password/request', { email }, authStatusOptions)
	return response.data
}

export const resetPasswordApi = async (data: { key: string; password: string }) => {
	const response = await authApi.post<AuthResponse>('/auth/password/reset', data, authStatusOptions)
	return response.data
}

export const verifyEmailApi = async (key: string) => {
	const response = await authApi.post<AuthResponse>(
		'/auth/email/verify',
		{ key },
		authStatusOptions,
	)
	return response.data
}

export const isPendingFlow = (response: AuthResponse, flowId: string) =>
	Boolean(response.data.flows?.some((flow) => flow.id === flowId && flow.isPending))

export const getApiErrorMessages = (error: unknown): string[] => {
	if (isAxiosError<ApiErrorResponse>(error)) {
		if (error.response?.status === 429) {
			return ['Too many attempts, please try again later']
		}
		const messages = error.response?.data?.errors?.map((err) => err.message)
		if (messages?.length) return messages
	}
	return ['Something went wrong']
}
