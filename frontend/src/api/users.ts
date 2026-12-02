import { api } from './axios'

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

export const getAccountApi = async () => {
	const { data } = await api.get<Account>('/users/me/')
	return data
}

export const updateAccountApi = async (values: Pick<Account, 'firstName' | 'lastName'>) => {
	const { data } = await api.patch<Account>('/users/me/', values)
	return data
}

export const deleteAccountApi = async () => {
	await api.delete('/users/me/')
}
