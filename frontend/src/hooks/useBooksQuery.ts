import { useEffect, useState } from 'react'
import { getBooksApi } from '../api/books'
import { sortBooksForDisplay } from '../handlers/bookHandlers'
import { type BOOKS_LIST_TYPES, type BookListItem } from '../types/book'

const PAGE_SIZE = 12

interface UseBooksQueryParams {
	listType: BOOKS_LIST_TYPES
	language: string
	level: string
	genre: string
	search: string
}

export const useBooksQuery = ({
	listType,
	language,
	level,
	genre,
	search,
}: UseBooksQueryParams) => {
	const [books, setBooks] = useState<BookListItem[]>([])
	const [page, setPage] = useState(1)
	const [total, setTotal] = useState(0)
	const [isLoading, setIsLoading] = useState(false)

	const load = async (reset = false) => {
		setIsLoading(true)

		const nextPage = reset ? 1 : page

		try {
			// listType/language/level/genre/search are not supported by the real
			// /books endpoint yet, so they're kept in the hook's API but not sent.
			const res = await getBooksApi({ page: nextPage, perPage: PAGE_SIZE })
			const enriched: BookListItem[] = res.data.map((book) => ({
				...book,
				languages: [book.language],
			}))
			setBooks((prev) => sortBooksForDisplay(reset ? enriched : [...prev, ...enriched]))
			setTotal(res.meta.total)
			setPage(nextPage + 1)
		} catch (err) {
			console.error('Failed to load books', err)
		} finally {
			setIsLoading(false)
		}
	}

	useEffect(() => {
		setBooks([])
		load(true)
	}, [listType, language, level, genre, search])

	const updateBook = (bookId: number, patch: Partial<BookListItem>) => {
		setBooks((prev) =>
			sortBooksForDisplay(prev.map((book) => (book.id === bookId ? { ...book, ...patch } : book))),
		)
	}

	return {
		books,
		total,
		isLoading,
		hasNextPage: books.length < total,
		loadMore: () => load(false),
		updateBook,
	}
}
