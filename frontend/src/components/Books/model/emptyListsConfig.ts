import type { ComponentType } from 'react'
import type { BOOKS_LIST_TYPES } from '../../../types/book'
import CompactEmptyListFavoritesImage from '../../Elements/SVGElements/CompactEmptyListFavoritesImage'
import CompactEmptyListInProgressImage from '../../Elements/SVGElements/CompactEmptyListInProgressImage'
import EmptyBooksListImage from '../../Elements/SVGElements/EmptyBooksListImage'
import EmptyVocabularyListImage from '../../Elements/SVGElements/EmptyVocabularyListImage'

type ImageComponent = ComponentType<{ className?: string }>

export interface EmptyListConfig {
	images: { large: ImageComponent; compact: ImageComponent }
	title: string
	text?: string
	buttonText?: string
}

const BOOK_IMAGES = { large: EmptyBooksListImage, compact: CompactEmptyListInProgressImage }
const VOCABULARY_IMAGES = { large: EmptyVocabularyListImage, compact: EmptyVocabularyListImage }

const EMPTY_LISTS_CONFIG = {
	error: { images: BOOK_IMAGES, title: 'Something went wrong', text: 'Try refreshing the page' },
	login_required: {
		images: BOOK_IMAGES,
		title: 'Log in to see your books',
		text: 'Your books, reading progress and favorites are saved to your account',
		buttonText: 'Log in',
	},
	no_results: {
		images: BOOK_IMAGES,
		title: 'No books found',
		text: 'Try changing your search or filters',
	},
	public_library: {
		images: BOOK_IMAGES,
		title: 'The library is empty for now',
		text: 'New books will appear here soon',
	},
	my_books: {
		images: BOOK_IMAGES,
		title: 'Your shelf is empty',
		text: 'Convert your first book and start reading at your level',
		buttonText: 'Convert Book',
	},
	currently_reading: {
		images: BOOK_IMAGES,
		title: 'No books in progress',
		text: 'Start reading a book to see it here',
	},
	finished: {
		images: BOOK_IMAGES,
		title: 'No finished books yet',
		text: 'Complete a book and it will appear in this list',
	},
	favorites: {
		images: { large: EmptyBooksListImage, compact: CompactEmptyListFavoritesImage },
		title: 'No favorite books yet',
		text: 'Mark books as favorite to find them quickly here',
	},
	vocabulary: {
		images: VOCABULARY_IMAGES,
		title: 'No saved words yet',
		text: 'Add words while reading to see them here',
	},
	vocabulary_filtered: {
		images: VOCABULARY_IMAGES,
		title: 'No words found',
		text: 'Try changing your search or filters',
	},
	vocabulary_login_required: {
		images: VOCABULARY_IMAGES,
		title: 'Save words while you read',
		text: 'Log in to keep the words you look up in this book',
		buttonText: 'Log in',
	},
} satisfies Record<string, EmptyListConfig>

interface BooksListEmptyState {
	isFiltered: boolean
	isError: boolean
	isGuest: boolean
}

export const getBooksListEmptyConfig = (
	listType: BOOKS_LIST_TYPES,
	{ isFiltered, isError, isGuest }: BooksListEmptyState,
): EmptyListConfig => {
	if (isError) return EMPTY_LISTS_CONFIG.error
	if (isGuest && listType !== 'public_library') return EMPTY_LISTS_CONFIG.login_required
	if (isFiltered) return EMPTY_LISTS_CONFIG.no_results
	return EMPTY_LISTS_CONFIG[listType]
}

export const getVocabularyEmptyConfig = (isFiltered: boolean, isGuest = false): EmptyListConfig => {
	if (isGuest) return EMPTY_LISTS_CONFIG.vocabulary_login_required
	return isFiltered ? EMPTY_LISTS_CONFIG.vocabulary_filtered : EMPTY_LISTS_CONFIG.vocabulary
}
