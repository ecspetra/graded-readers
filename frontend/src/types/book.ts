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

export type GradedVersionStatus = 'pending' | 'processing' | 'done' | 'failed'

export interface GradedVersion {
	id: string
	level: LANGUAGE_LEVEL_KEY
	language: string
	status: GradedVersionStatus
	progress: number
	file: string | null
	createdAt: string
	updatedAt: string
}

// Достаточно для бейджа уровня
export type GradedVersionSummary = Pick<GradedVersion, 'level' | 'status'>

// Элемент списка GET /api/books/ (BookListSerializer; ключи уже в camelCase)
export interface ApiBook {
	id: string
	title: string
	language: string
	authors: string[]
	tags: string[]
	cover: string | null
	// Готовые версии видны всем, незаконченные — только владельцу
	gradedVersions: GradedVersion[]
	isOwner: boolean
	isFavorite: boolean
	isFinished: boolean
	// Доля прочитанного, 0..1
	readingProgress: number
	createdAt: string
}

// GET /api/books/{id}/ (BookDetailSerializer)
export interface ApiBookDetail extends ApiBook {
	description: string
	publisher: string
	publishDate: string | null
	copyright: string
	isbn: string | null
	originalFile: string
	readingTimeMinutes: number | null
	// Прогресс каждого открытого текста: ключ — id версии или 'original'
	sourceProgress: Record<string, number>
	// CEFR-уровень оригинала, определяется при разборе текста; '' — ещё не определён
	level: string
	// Разбор текста оригинала: pending | processing | done | failed
	textStatus: string
	updatedAt: string
}

export type BookListItem = ApiBook
export type BookDetailItem = ApiBookDetail
export type AnyBook = BookListItem | BookDetailItem

export interface GetBooksParams {
	list?: BOOKS_LIST_TYPES
	search?: string
	language?: string
	level?: string
	tag?: string
	page?: number
	pageSize?: number
}

export interface RequestGradedVersionParams {
	level: string
	language: string
}

export interface ReadingStateUpdate {
	isFavorite?: boolean
	isFinished?: boolean
	progress?: number
	// К какому тексту относится progress: id версии или 'original'
	source?: string
}

export interface ReadingState {
	isFavorite: boolean
	isFinished: boolean
	progress: number
	lastReadAt: string | null
	finishedAt: string | null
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

export interface BookTextPage {
	number: number
	html: string
	wordCount: number
	totalPages: number
}
