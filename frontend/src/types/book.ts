import { type LanguageLevel } from '../config/languageLevelFilters'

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

const DEFAULT_LIST_TYPE = BOOKS_LISTS.public_library.value

const isBooksListType = (value: string | null): value is BOOKS_LIST_TYPES =>
	Object.values(BOOKS_LISTS).some((item) => item.value === value)

// The library page shows the Public Library when ?list= is missing or unknown
export const parseListType = (value: string | null): BOOKS_LIST_TYPES =>
	isBooksListType(value) ? value : DEFAULT_LIST_TYPE

export type BOOKS_LIST_LAYOUTS = 'largeGrid' | 'compactGrid' | 'verticalList'

export type GradedVersionStatus = 'pending' | 'processing' | 'done' | 'failed'

export interface GradedVersion {
	id: string
	level: LanguageLevel
	language: string
	status: GradedVersionStatus
	progress: number
	file: string | null
	createdAt: string
	updatedAt: string
}

export type GradedVersionSummary = Pick<GradedVersion, 'level' | 'status'>

export interface ApiBook {
	id: string
	title: string
	language: string
	authors: string[]
	tags: string[]
	cover: string | null
	gradedVersions: GradedVersion[]
	isOwner: boolean
	isFavorite: boolean
	isFinished: boolean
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
	sourceProgress: Record<string, number>
	level: string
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
	source?: string
}

export interface ReadingState {
	isFavorite: boolean
	isFinished: boolean
	progress: number
	lastReadAt: string | null
	finishedAt: string | null
}

export interface BookTextSource {
	bookId: string
	versionId: string | null
}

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
