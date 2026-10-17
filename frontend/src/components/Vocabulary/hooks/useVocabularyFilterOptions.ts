import { useMemo } from 'react'
import { getLanguageName } from '../../../handlers/languageHandlers'
import { useReaderStore } from '../../../store/useReaderStore'
import { type BookListItem } from '../../../types/book'

export const useVocabularyFilterOptions = (books: BookListItem[] = []) => {
	const progressMap = useReaderStore((s) => s.progressMap)

	const bookOptions = useMemo(() => {
		const readBooks = Object.keys(progressMap)
			.map((id) => books.find((b) => String(b.id) === id))
			.filter(Boolean)
		return [
			{ value: 'all', label: 'All Books' },
			...readBooks.map((b) => ({ value: String(b!.id), label: b!.title })),
		]
	}, [progressMap, books])

	const languageOptions = useMemo(() => {
		const codes = Array.from(
			new Set(
				Object.keys(progressMap)
					.map((id) => books.find((b) => String(b.id) === id)?.language)
					.filter((code): code is string => Boolean(code)),
			),
		)
		return [
			{ value: 'all', label: 'All Languages' },
			...codes.map((code) => ({
				value: code,
				label: getLanguageName(code, [code]),
			})),
		]
	}, [progressMap, books])

	return { bookOptions, languageOptions }
}
