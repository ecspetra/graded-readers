import type {
	ApiBook,
	ApiBookDetail,
	BookContentMeta,
	BookTextPage,
	BookTextSource,
	GetBooksParams,
	GradedVersion,
	ReadingState,
	ReadingStateUpdate,
	RequestGradedVersionParams,
} from '../types/book'
import { api } from './axios'
import type { DrfPaginatedResponse } from './pagination'

const withoutEmptyValues = (params: object) =>
	Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value != null))

export const getBooksApi = async (params: GetBooksParams = {}) => {
	const { data } = await api.get<DrfPaginatedResponse<ApiBook>>('/books/', {
		params: withoutEmptyValues(params),
	})
	return data
}

export const uploadBookApi = async (file: File) => {
	const formData = new FormData()
	formData.append('original_file', file)
	const { data } = await api.post<ApiBookDetail>('/books/', formData)
	return data
}

export const getBookApi = async (bookId: string) => {
	const { data } = await api.get<ApiBookDetail>(`/books/${bookId}/`)
	return data
}

export const deleteBookApi = async (bookId: string) => {
	await api.delete(`/books/${bookId}/`)
}

export const requestGradedVersionApi = async (
	bookId: string,
	params: RequestGradedVersionParams,
) => {
	const { data } = await api.post<GradedVersion>(`/books/${bookId}/graded-versions/`, params)
	return data
}

export const deleteGradedVersionApi = async (versionId: string) => {
	await api.delete(`/graded-versions/${versionId}/`)
}

export const updateReadingStateApi = async (bookId: string, update: ReadingStateUpdate) => {
	const { data } = await api.patch<ReadingState>(`/books/${bookId}/reading-state/`, update)
	return data
}

const contentBasePath = ({ bookId, versionId }: BookTextSource) =>
	versionId ? `/graded-versions/${versionId}/content` : `/books/${bookId}/content`

export const getBookContentApi = async (source: BookTextSource) => {
	const { data } = await api.get<BookContentMeta>(`${contentBasePath(source)}/`)
	return data
}

export const getBookTextPageApi = async (source: BookTextSource, pageNumber: number) => {
	const { data } = await api.get<BookTextPage>(`${contentBasePath(source)}/pages/${pageNumber}/`)
	return data
}
