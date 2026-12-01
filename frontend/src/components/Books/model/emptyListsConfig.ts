import type { ComponentType } from 'react'
import { type BOOKS_LIST_TYPES } from '../../../types/book'
import CompactEmptyListFavoritesImage from '../../Elements/SVGElements/CompactEmptyListFavoritesImage'
import CompactEmptyListInProgressImage from '../../Elements/SVGElements/CompactEmptyListInProgressImage'
import EmptyBooksListImage from '../../Elements/SVGElements/EmptyBooksListImage'
import EmptyVocabularyListImage from '../../Elements/SVGElements/EmptyVocabularyListImage'

type EmptyListLayout = 'large' | 'compact'

export interface EmptyListConfig {
	layout?: EmptyListLayout
	image?: {
		large: ComponentType<{ classNames?: string }>
		compact: ComponentType<{ classNames?: string }>
	}
	title?: string
	text?: string
	isShowButton?: boolean
	buttonText?: string
	onButtonClick?: () => void
	classNames?: string
}

export const EMPTY_LISTS_CONFIG: Record<
	| BOOKS_LIST_TYPES
	| 'no_results'
	| 'error'
	| 'login_required'
	| 'vocabulary'
	| 'vocabulary_filtered'
	| 'vocabulary_login_required',
	EmptyListConfig
> = {
	error: {
		image: {
			large: EmptyBooksListImage,
			compact: CompactEmptyListInProgressImage,
		},
		title: 'Something went wrong',
		text: 'Try refreshing the page',
	},

	login_required: {
		image: {
			large: EmptyBooksListImage,
			compact: CompactEmptyListInProgressImage,
		},
		title: 'Log in to see your books',
		text: 'Your books, reading progress and favorites are saved to your account',
		isShowButton: true,
		buttonText: 'Log in',
	},

	no_results: {
		image: {
			large: EmptyBooksListImage,
			compact: CompactEmptyListInProgressImage,
		},
		title: 'No books found',
		text: 'Try changing your search or filters',
	},

	public_library: {
		image: {
			large: EmptyBooksListImage,
			compact: CompactEmptyListInProgressImage,
		},
		title: 'The library is empty for now',
		text: 'New books will appear here soon',
	},

	my_books: {
		image: {
			large: EmptyBooksListImage,
			compact: CompactEmptyListInProgressImage,
		},
		title: 'Your shelf is empty',
		text: 'Convert your first book and start reading at your level',
		isShowButton: true,
		buttonText: 'Convert Book',
	},

	currently_reading: {
		image: {
			large: EmptyBooksListImage,
			compact: CompactEmptyListInProgressImage,
		},
		title: 'No books in progress',
		text: 'Start reading a book to see it here',
	},

	finished: {
		image: {
			large: EmptyBooksListImage,
			compact: CompactEmptyListInProgressImage,
		},
		title: 'No finished books yet',
		text: 'Complete a book and it will appear in this list',
	},

	favorites: {
		image: {
			large: EmptyBooksListImage,
			compact: CompactEmptyListFavoritesImage,
		},
		title: 'No favorite books yet',
		text: 'Mark books as favorite to find them quickly here',
	},

	vocabulary: {
		image: {
			large: EmptyVocabularyListImage,
			compact: EmptyVocabularyListImage,
		},
		title: 'No saved words yet',
		text: 'Add words while reading to see them here',
	},

	vocabulary_filtered: {
		image: {
			large: EmptyVocabularyListImage,
			compact: EmptyVocabularyListImage,
		},
		title: 'No words found',
		text: 'Try changing your search or filters',
	},

	vocabulary_login_required: {
		image: {
			large: EmptyVocabularyListImage,
			compact: EmptyVocabularyListImage,
		},
		title: 'Save words while you read',
		text: 'Log in to keep the words you look up in this book',
		isShowButton: true,
		buttonText: 'Log in',
	},
}

export const getBooksListEmptyConfig = (
	listType: BOOKS_LIST_TYPES,
	{ isFiltered, isError, isGuest }: { isFiltered: boolean; isError: boolean; isGuest: boolean },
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
