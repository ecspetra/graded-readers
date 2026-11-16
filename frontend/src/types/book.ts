import { type LANGUAGE_LEVEL_KEY } from '../config/languageLevelFilters'

export const BOOKS_LISTS = {
	public_library: {
		value: 'public_library',
		label: 'Public Library',
	},
	my_books: {
		value: 'my_books',
		label: 'My Books',
	},
	currently_reading: {
		value: 'currently_reading',
		label: 'Currently Reading',
	},
	finished: {
		value: 'finished',
		label: 'Finished',
	},
	favorites: {
		value: 'favorites',
		label: 'Favorites',
	},
} as const

export type BOOKS_LIST_TYPES = (typeof BOOKS_LISTS)[keyof typeof BOOKS_LISTS]['value']

export type BOOKS_LIST_LAYOUTS = 'largeGrid' | 'compactGrid' | 'verticalList'

export interface GradedVersionSummary {
	level: LANGUAGE_LEVEL_KEY
	status: string
}

// Элемент списка GET /api/books/ (BookSerializer)
export interface ApiBook {
	id: string
	title: string
	language: string
	authors: string[]
	tags: string[]
	cover: string | null
	// В API пока нет: уровни приходят только из моков
	gradedVersions?: GradedVersionSummary[]
	createdAt: string
}

// GET /api/books/{id}/ (BookSerializer)
export interface ApiBookDetail extends Omit<ApiBook, 'gradedVersions'> {
	description: string
	publisher: string
	publishDate: string | null
	copyright: string
	isbn: string | null
	originalFile: string
	updatedAt: string
	// В API пока нет
	gradedVersions?: GradedVersion[]
}

export interface BookUiState {
	languages?: string[]
	levels?: Record<string, string[]>
	levelInProcessing?: Record<string, string[]> | null
	filteredLanguageLevels?: string[]
	isCurrentlyReading?: boolean
	isFinished?: boolean
	isFavoriteBook?: boolean
	isBookLevelsUpdated?: boolean
	readingTime?: string
	previewImages?: string[]
}

export type BookListItem = ApiBook & BookUiState
export type BookDetailItem = ApiBookDetail & BookUiState
export type AnyBook = BookListItem | BookDetailItem

export interface PaginatedResponse<T> {
	data: T[]
	links: {
		first: string | null
		last: string | null
		prev: string | null
		next: string | null
	}
	meta: {
		currentPage: number
		from: number | null
		lastPage: number
		links: { url: string | null; label: string; active: boolean }[]
		path: string
		perPage: number
		to: number | null
		total: number
	}
}

export interface GetBooksParams {
	page?: number
	perPage?: number
}

export interface GradedVersion {
	id: string
	level: LANGUAGE_LEVEL_KEY
	language: string
	status: 'pending' | 'processing' | 'done' | 'failed'
	progress: number
	file: string
	createdAt: string
	updatedAt: string
}

export interface RequestGradedVersionParams {
	level: string
	language: string
}

// ── Текст книги для читалки (GET .../content/ и .../content/blocks/) ──────────

// Источник текста: оригинал книги или одна из её версий
export type BookTextSource = { bookId: string; versionId: string | null }

export type BookContentStatus = 'pending' | 'processing' | 'done' | 'failed'

export interface BookTocEntry {
	title: string
	level: number
	blockIndex: number
	page: number
}

export interface BookContentMeta {
	status: BookContentStatus
	error: string
	// Страницы по ровно wordsPerPage слов (последняя может быть короче)
	totalPages: number
	totalWords: number
	wordsPerPage: number
	totalBlocks: number
	totalLength: number
	toc: BookTocEntry[]
	parsedAt: string | null
}

export type BookTextBlockType = 'paragraph' | 'heading' | 'image' | 'divider'

export interface BookTextBlock {
	index: number
	type: BookTextBlockType
	html: string
	textLength: number
	previousTextLength: number
}

export interface BookTextBlocksPage {
	blocks: BookTextBlock[]
	nextFrom: number | null
	totalBlocks: number
}

export interface BookTextPage {
	number: number
	html: string
	wordCount: number
	totalPages: number
}
