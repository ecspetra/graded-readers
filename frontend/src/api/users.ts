import { api } from './axios.ts'

// GET /api/users/me/ (ключи уже в camelCase, см. api/axios.ts)
export interface Account {
	id: number
	email: string
	firstName: string
	lastName: string
	conversionsLimit: number
	conversionsUsed: number
	conversionsLeft: number
	booksFinished: number
	wordsSaved: number
}

export const getAccountApi = async (): Promise<Account> => {
	const { data } = await api.get<Account>('/users/me/')
	return data
}

export const updateAccountApi = async (
	values: Pick<Account, 'firstName' | 'lastName'>,
): Promise<Account> => {
	const { data } = await api.patch<Account>('/users/me/', values)
	return data
}

// Удаляет аккаунт вместе с книгами, версиями и словарём; сессия завершается
export const deleteAccountApi = async (): Promise<void> => {
	await api.delete('/users/me/')
}
