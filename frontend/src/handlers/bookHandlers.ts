import { type GradedVersionSummary } from '../types/book'

export const formatAuthors = (authors: string[]): string => authors.join(', ')

export const formatTag = (tag: string): string => {
	const text = tag.replace(/-/g, ' ')
	return text.charAt(0).toUpperCase() + text.slice(1)
}

// gradedVersions в API списка пока нет — такая книга не в процессе конвертации
export const isBookInConversionProcess = (book: { gradedVersions?: GradedVersionSummary[] }) =>
	(book.gradedVersions ?? []).some((v) => v.status === 'processing' || v.status === 'pending')

