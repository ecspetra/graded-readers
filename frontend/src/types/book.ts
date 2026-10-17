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

export interface BookAuthor {
	id: number
	name: string
}

export interface BookTag {
	id: number
	name: string
}

export interface BookCover {
	url: string
	fileName: string
	mimeType: string
	size: number
	sizeFormatted: string
}

export interface GradedVersionSummary {
	level: LANGUAGE_LEVEL_KEY
	status: string
}

export interface ApiBook {
	id: number
	title: string
	language: string
	authors: BookAuthor[]
	tags: BookTag[]
	cover?: BookCover | null
	gradedVersions: GradedVersionSummary[]
	createdAt: string
}

export interface BookSeries {
	id: number
	name: string
}

export interface BookIdentifier {
	type: string
	value: string
}

export interface ApiBookDetail extends Omit<ApiBook, 'cover' | 'gradedVersions'> {
	description: string
	publisher: string
	publishDate: string
	copyright: string
	seriesVolume: number
	series: BookSeries | null
	identifiers: BookIdentifier[]
	gradedVersions: GradedVersion[]
	originalFile: BookCover
	cover?: { original: BookCover } | null
	updatedAt: string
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
	id: number
	level: LANGUAGE_LEVEL_KEY
	language: string
	status: 'pending' | 'processing' | 'done' | 'failed'
	progress: number
	file: BookCover
	createdAt: string
	updatedAt: string
}

export interface RequestGradedVersionParams {
	level: string
	language: string
}
