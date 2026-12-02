import type { AuthResponse, LoginFormValues, SignupRequest } from '../types/auth'
import { authApi } from './axios'

const authStatusOptions = {
	validateStatus: (status: number) => status === 200 || status === 401,
}

export const getSessionApi = async () => {
	const { data } = await authApi.get<AuthResponse>('/auth/session', authStatusOptions)
	return data
}

export const loginApi = async (values: LoginFormValues) => {
	const { data } = await authApi.post<AuthResponse>('/auth/login', values, authStatusOptions)
	return data
}

export const signupApi = async (values: SignupRequest) => {
	const { data } = await authApi.post<AuthResponse>('/auth/signup', values, authStatusOptions)
	return data
}

export const logoutApi = async () => {
	const { data } = await authApi.delete<AuthResponse>('/auth/session', authStatusOptions)
	return data
}

export const requestPasswordResetApi = async (email: string) => {
	const { data } = await authApi.post<AuthResponse>(
		'/auth/password/request',
		{ email },
		authStatusOptions,
	)
	return data
}

export const resetPasswordApi = async (values: { key: string; password: string }) => {
	const { data } = await authApi.post<AuthResponse>(
		'/auth/password/reset',
		values,
		authStatusOptions,
	)
	return data
}

export const verifyEmailApi = async (key: string) => {
	const { data } = await authApi.post<AuthResponse>(
		'/auth/email/verify',
		{ key },
		authStatusOptions,
	)
	return data
}

export const changePasswordApi = async (values: {
	currentPassword: string
	newPassword: string
}) => {
	const { data } = await authApi.post<AuthResponse>('/account/password/change', values)
	return data
}

export const isPendingFlow = (response: AuthResponse, flowId: string) =>
	Boolean(response.data.flows?.some((flow) => flow.id === flowId && flow.isPending))
