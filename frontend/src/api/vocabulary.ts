import { api } from './axios'
import { type DrfPaginatedResponse, fetchAllPages, MAX_PAGE_SIZE } from './pagination'

export interface ApiVocabularyItem {
	id: string
	word: string
	usageExample: string
	language: string
	book: string | null
	bookTitle: string | null
	createdAt: string
}

export interface ApiVocabularyStats {
	totalWords: number
	books: { id: string; title: string }[]
	languages: string[]
}

export interface GetVocabularyParams {
	page?: number
	pageSize?: number
	book?: string
	language?: string
}

export interface AddVocabularyWordParams {
	word: string
	usageExample?: string
	book: string
}

export const getVocabularyApi = async (params: GetVocabularyParams = {}) => {
	const { data } = await api.get<DrfPaginatedResponse<ApiVocabularyItem>>('/vocabulary/', {
		params,
	})
	return data
}

export const getBookVocabularyApi = (bookId: string) =>
	fetchAllPages((page) => getVocabularyApi({ book: bookId, page, pageSize: MAX_PAGE_SIZE }))

export const getAllVocabularyApi = () =>
	fetchAllPages((page) => getVocabularyApi({ page, pageSize: MAX_PAGE_SIZE }))

export const getVocabularyStatsApi = async () => {
	const { data } = await api.get<ApiVocabularyStats>('/vocabulary/stats/')
	return data
}

export const addVocabularyWordApi = async (params: AddVocabularyWordParams) => {
	const { data } = await api.post<ApiVocabularyItem>('/vocabulary/', params)
	return data
}

export const removeVocabularyWordApi = async (id: string) => {
	await api.delete(`/vocabulary/${id}/`)
}
