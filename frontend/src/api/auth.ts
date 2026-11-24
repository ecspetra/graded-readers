import { isAxiosError } from 'axios'
import type { ApiErrorResponse, AuthResponse, LoginFormValues } from '../types/auth'
import { authApi } from './axios'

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
	const response = await authApi.post<AuthResponse>(
		'/auth/password/request',
		{ email },
		authStatusOptions,
	)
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

export const changePasswordApi = async (data: { currentPassword: string; newPassword: string }) => {
	const response = await authApi.post<AuthResponse>('/account/password/change', data)
	return response.data
}

export const isPendingFlow = (response: AuthResponse, flowId: string) =>
	Boolean(response.data.flows?.some((flow) => flow.id === flowId && flow.isPending))

const getDrfMessages = (data: unknown): string[] => {
	if (!data || typeof data !== 'object') return []
	// code is a machine-readable error id (e.g. conversion_limit_reached), not a message
	return Object.entries(data).flatMap(([key, value]: [string, unknown]) => {
		if (key === 'code') return []
		if (typeof value === 'string') return [value]
		if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
		return []
	})
}

export const getApiErrorMessages = (error: unknown): string[] => {
	if (isAxiosError<ApiErrorResponse | undefined>(error)) {
		if (error.response?.status === 429) {
			return ['Too many attempts, please try again later']
		}
		const authMessages = error.response?.data?.errors?.map((err) => err.message)
		if (authMessages?.length) return authMessages
		const drfMessages = getDrfMessages(error.response?.data)
		if (drfMessages.length) return drfMessages
	}
	return ['Something went wrong']
}
