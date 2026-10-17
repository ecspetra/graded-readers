import type { LANGUAGE_LEVEL_KEY } from '../config/languageLevelFilters'
import {
	MOCK_BOOKS,
	PREVIEW_PROCESSING_BOOK_ID,
	createMockGradedVersion,
	createMockUploadedBook,
	demoDelay,
	getMockBookDetail,
	getMockGradedVersions,
	getPreviewProcessingBookDetail,
	isMockUploadedBook,
	resolveMockUploadedBook,
} from '../mocks/demoData'
import type {
	ApiBook,
	ApiBookDetail,
	GetBooksParams,
	GradedVersion,
	PaginatedResponse,
	RequestGradedVersionParams,
} from '../types/book'

// Бэкенд для книг ещё не готов: все функции отдают демо-данные из mocks/demoData.ts.
// Когда появятся эндпоинты в DRF, здесь нужно будет ходить в `api` из ./axios.

export const getBooksApi = async (
	params: GetBooksParams = {},
): Promise<PaginatedResponse<ApiBook>> => {
	await demoDelay()
	const perPage = params.perPage ?? MOCK_BOOKS.length
	const page = params.page ?? 1
	const start = (page - 1) * perPage
	const data = MOCK_BOOKS.slice(start, start + perPage)
	return {
		data,
		links: { first: null, last: null, prev: null, next: null },
		meta: {
			currentPage: page,
			from: data.length ? start + 1 : null,
			lastPage: Math.max(1, Math.ceil(MOCK_BOOKS.length / perPage)),
			links: [],
			path: '/books',
			perPage,
			to: data.length ? start + data.length : null,
			total: MOCK_BOOKS.length,
		},
	}
}

export const uploadBookApi = async (document: File): Promise<ApiBookDetail> => {
	await demoDelay(600)
	return createMockUploadedBook(document)
}

export const getGradedVersionsApi = async (bookId: number | string): Promise<GradedVersion[]> => {
	await demoDelay(200)
	return getMockGradedVersions(bookId)
}

export const requestGradedVersionApi = async (
	bookId: number | string,
	params: RequestGradedVersionParams,
): Promise<GradedVersion> => {
	await demoDelay(300)
	const level = params.level as LANGUAGE_LEVEL_KEY
	return createMockGradedVersion(Number(bookId), level, params.language)
}

export const getBookApi = async (bookId: number | string): Promise<ApiBookDetail> => {
	await demoDelay(150)

	if (Number(bookId) === PREVIEW_PROCESSING_BOOK_ID) return getPreviewProcessingBookDetail()

	if (isMockUploadedBook(bookId)) {
		const uploaded = resolveMockUploadedBook(Number(bookId))
		if (uploaded) return uploaded
	}

	const book = getMockBookDetail(bookId)
	if (book) return book

	throw new Error(`Mock book "${bookId}" not found`)
}
