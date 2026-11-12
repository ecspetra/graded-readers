import type {
	ApiBook,
	ApiBookDetail,
	GetBooksParams,
	GradedVersion,
	PaginatedResponse,
	RequestGradedVersionParams,
} from '../types/book'
import { api } from './axios.ts'

// Ответ DRF PageNumberPagination (ключи уже в camelCase, см. api/axios.ts)
interface DrfPaginatedResponse<T> {
	count: number
	next: string | null
	previous: string | null
	results: T[]
}

const DEFAULT_PAGE_SIZE = 12 // StandardResultsSetPagination.page_size на бэкенде

export const getBooksApi = async (
	params: GetBooksParams = {},
): Promise<PaginatedResponse<ApiBook>> => {
	const perPage = params.perPage ?? DEFAULT_PAGE_SIZE
	const page = params.page ?? 1
	const start = (page - 1) * perPage

	const { data } = await api.get<DrfPaginatedResponse<ApiBook>>('/books/', {
		params: { page, pageSize: perPage },
	})
	const books = data.results

	return {
		data: books,
		links: { first: null, last: null, prev: data.previous, next: data.next },
		meta: {
			currentPage: page,
			from: books.length ? start + 1 : null,
			lastPage: Math.max(1, Math.ceil(data.count / perPage)),
			links: [],
			path: '/books',
			perPage,
			to: books.length ? start + books.length : null,
			total: data.count,
		},
	}
}

// POST /api/books/ — multipart; title и language на бэкенде обязательны
export const uploadBookApi = async (document: File): Promise<ApiBookDetail> => {
	const formData = new FormData()
	formData.append('original_file', document)
	formData.append('title', document.name.replace(/\.epub$/i, ''))
	const { data } = await api.post<ApiBookDetail>('/books/', formData)
	return data
}

export const getBookApi = async (bookId: string): Promise<ApiBookDetail> => {
	const { data } = await api.get<ApiBookDetail>(`/books/${bookId}/`)
	return data
}

// Эндпоинтов для GradedVersion на бэкенде пока нет
export const getGradedVersionsApi = async (bookId: string): Promise<GradedVersion[]> => {
	void bookId
	return []
}

export const requestGradedVersionApi = async (
	bookId: string,
	params: RequestGradedVersionParams,
): Promise<GradedVersion> => {
	void bookId
	void params
	throw new Error('Graded versions are not supported by the API yet')
}
