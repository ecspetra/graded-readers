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
import { api } from './axios.ts'

// Ответ DRF PageNumberPagination (ключи уже в camelCase, см. api/axios.ts)
export interface DrfPaginatedResponse<T> {
	count: number
	next: string | null
	previous: string | null
	results: T[]
}

// GET /api/books/?list=&search=&language=&level=&tag=&page=&page_size=
export const getBooksApi = async (
	params: GetBooksParams = {},
): Promise<DrfPaginatedResponse<ApiBook>> => {
	// Пустые фильтры не отправляем: axios пропускает только undefined
	const query = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))
	const { data } = await api.get<DrfPaginatedResponse<ApiBook>>('/books/', { params: query })
	return data
}

// POST /api/books/ — только файл: название, авторов, язык и обложку бэкенд берёт из EPUB
export const uploadBookApi = async (document: File): Promise<ApiBookDetail> => {
	const formData = new FormData()
	formData.append('original_file', document)
	const { data } = await api.post<ApiBookDetail>('/books/', formData)
	return data
}

export const getBookApi = async (bookId: string): Promise<ApiBookDetail> => {
	const { data } = await api.get<ApiBookDetail>(`/books/${bookId}/`)
	return data
}

export const deleteBookApi = async (bookId: string): Promise<void> => {
	await api.delete(`/books/${bookId}/`)
}

// Повторный запрос той же версии не создаёт дубль и не тратит конвертацию
export const requestGradedVersionApi = async (
	bookId: string,
	params: RequestGradedVersionParams,
): Promise<GradedVersion> => {
	const { data } = await api.post<GradedVersion>(`/books/${bookId}/graded-versions/`, params)
	return data
}

export const deleteGradedVersionApi = async (versionId: string): Promise<void> => {
	await api.delete(`/graded-versions/${versionId}/`)
}

export const updateReadingStateApi = async (
	bookId: string,
	update: ReadingStateUpdate,
): Promise<ReadingState> => {
	const { data } = await api.patch<ReadingState>(`/books/${bookId}/reading-state/`, update)
	return data
}

const contentBasePath = ({ bookId, versionId }: BookTextSource) =>
	versionId ? `/graded-versions/${versionId}/content` : `/books/${bookId}/content`

export const getBookContentApi = async (source: BookTextSource): Promise<BookContentMeta> => {
	const { data } = await api.get<BookContentMeta>(`${contentBasePath(source)}/`)
	return data
}

export const getBookTextPageApi = async (
	source: BookTextSource,
	pageNumber: number,
): Promise<BookTextPage> => {
	const { data } = await api.get<BookTextPage>(`${contentBasePath(source)}/pages/${pageNumber}/`)
	return data
}
