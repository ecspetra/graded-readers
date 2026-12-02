import { isAxiosError } from 'axios'
import type { ApiErrorResponse } from '../types/auth'

const FALLBACK_MESSAGE = 'Something went wrong'

const getFieldMessages = (data: unknown): string[] => {
	if (!data || typeof data !== 'object') return []
	return Object.entries(data).flatMap(([key, value]: [string, unknown]) => {
		if (key === 'code') return []
		if (typeof value === 'string') return [value]
		if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
		return []
	})
}

export const getApiErrorMessages = (error: unknown, fallback = FALLBACK_MESSAGE): string[] => {
	if (isAxiosError<ApiErrorResponse | undefined>(error)) {
		if (error.response?.status === 429) return ['Too many attempts, please try again later']
		const authMessages = error.response?.data?.errors?.map((err) => err.message)
		if (authMessages?.length) return authMessages
		const fieldMessages = getFieldMessages(error.response?.data)
		if (fieldMessages.length) return fieldMessages
	}
	return [fallback]
}

export const getApiErrorMessage = (error: unknown, fallback = FALLBACK_MESSAGE) =>
	getApiErrorMessages(error, fallback).join(' ')

export const getApiErrorCode = (error: unknown): string | undefined => {
	if (!isAxiosError<{ code?: unknown } | undefined>(error)) return undefined
	const code = error.response?.data?.code
	return typeof code === 'string' ? code : undefined
}

export const isNotFoundError = (error: unknown) =>
	isAxiosError(error) && error.response?.status === 404

export const isNetworkError = (error: unknown) => isAxiosError(error) && !error.response
