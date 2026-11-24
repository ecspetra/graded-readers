import { api } from './axios.ts'
import { type DrfPaginatedResponse } from './books'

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

const MAX_PAGE_SIZE = 100

export const getVocabularyApi = async (
	params: GetVocabularyParams = {},
): Promise<DrfPaginatedResponse<ApiVocabularyItem>> => {
	const { data } = await api.get<DrfPaginatedResponse<ApiVocabularyItem>>('/vocabulary/', {
		params,
	})
	return data
}

export const getBookVocabularyApi = async (bookId: string): Promise<ApiVocabularyItem[]> => {
	const items: ApiVocabularyItem[] = []
	for (let page = 1; ; page++) {
		const data = await getVocabularyApi({ book: bookId, page, pageSize: MAX_PAGE_SIZE })
		items.push(...data.results)
		if (!data.next) return items
	}
}

export const getAllVocabularyApi = async (): Promise<ApiVocabularyItem[]> => {
	const items: ApiVocabularyItem[] = []
	for (let page = 1; ; page++) {
		const data = await getVocabularyApi({ page, pageSize: MAX_PAGE_SIZE })
		items.push(...data.results)
		if (!data.next) return items
	}
}

export const getVocabularyStatsApi = async (): Promise<ApiVocabularyStats> => {
	const { data } = await api.get<ApiVocabularyStats>('/vocabulary/stats/')
	return data
}

export const addVocabularyWordApi = async (
	params: AddVocabularyWordParams,
): Promise<ApiVocabularyItem> => {
	const { data } = await api.post<ApiVocabularyItem>('/vocabulary/', params)
	return data
}

export const removeVocabularyWordApi = async (id: string): Promise<void> => {
	await api.delete(`/vocabulary/${id}/`)
}
