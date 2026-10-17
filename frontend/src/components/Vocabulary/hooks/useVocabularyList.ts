import { useCallback, useEffect, useMemo, useState } from 'react'
import { useReaderStore } from '../../../store/useReaderStore'
import { type BookListItem } from '../../../types/book'
import { type VocabularyListFiltersState, type VocabularyListItem } from '../model/types'

const PAGE_SIZE = 20

export const useVocabularyList = (
	filters: VocabularyListFiltersState,
	books: BookListItem[] = [],
) => {
	const [page, setPage] = useState(1)
	const progressMap = useReaderStore((s) => s.progressMap)

	const vocabularyList = useMemo<VocabularyListItem[]>(() => {
		const entries: VocabularyListItem[] = []
		Object.entries(progressMap).forEach(([bookId, data]) => {
			const book = books.find((b) => String(b.id) === bookId)
			if (!book) return
			const language = book.language ?? 'en'
			data.newWords.forEach((e) => {
				const word = typeof e === 'string' ? e : e.word
				const sentence = typeof e === 'string' ? '' : e.sentence
				entries.push({ word, sentence, bookId, bookName: book.title, language })
			})
		})
		return entries
	}, [progressMap, books])

	const filtered = useMemo(() => {
		const { search, bookId, language } = filters
		return vocabularyList.filter((e) => {
			const matchesSearch = e.word.toLowerCase().includes(search.toLowerCase())
			const matchesBook = bookId === 'all' || e.bookId === bookId
			const matchesLanguage = language === 'all' || e.language === language
			return matchesSearch && matchesBook && matchesLanguage
		})
	}, [vocabularyList, filters])

	useEffect(() => {
		setPage(1)
	}, [filters])

	const total = filtered.length
	const visibleItems = useMemo(() => filtered.slice(0, page * PAGE_SIZE), [filtered, page])

	const loadMore = useCallback(() => setPage((p) => p + 1), [])

	const stats = useMemo(
		() => ({
			totalWords: vocabularyList.length,
			booksWithWords: new Set(vocabularyList.map((e) => e.bookId)).size,
			uniqueLanguages: new Set(vocabularyList.map((e) => e.language)).size,
		}),
		[vocabularyList],
	)

	return { vocabularyList, filtered: visibleItems, total, isLoading: false, loadMore, stats }
}
