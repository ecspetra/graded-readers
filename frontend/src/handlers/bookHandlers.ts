import {
	type BookAuthor,
	type BookListItem,
	type BookTag,
	type GradedVersionSummary,
} from '../types/book'

export const formatAuthors = (authors: BookAuthor[]): string =>
	authors.map((author) => author.name).join(', ')

export const getTagNames = (tags: BookTag[]): string[] => tags.map((tag) => tag.name)

export const isBookInConversionProcess = (book: { gradedVersions: GradedVersionSummary[] }) =>
	book.gradedVersions.some((v) => v.status === 'processing' || v.status === 'pending')

// Books currently converting (or that just finished, still showing "New Level")
// are pinned to the top so the conversion card and the card that replaces it
// always render first; everything else is ordered by newest first.
export const sortBooksForDisplay = (books: BookListItem[]): BookListItem[] =>
	[...books].sort((a, b) => {
		const aPinned = isBookInConversionProcess(a) || Boolean(a.isBookLevelsUpdated)
		const bPinned = isBookInConversionProcess(b) || Boolean(b.isBookLevelsUpdated)
		if (aPinned !== bPinned) return aPinned ? -1 : 1
		return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
	})
