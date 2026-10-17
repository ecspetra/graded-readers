import axios from 'axios'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getBookApi } from '../../../api/books'
import { ROUTES } from '../../../constants/routes'
import { type BookDetailItem } from '../../../types/book'

export const useBookDetail = (bookId: string | undefined) => {
	const navigate = useNavigate()
	const [book, setBook] = useState<BookDetailItem | null>(null)
	const [isLoading, setIsLoading] = useState(true)

	useEffect(() => {
		if (!bookId) return

		setIsLoading(true)

		getBookApi(bookId)
			.then((data) => setBook(data))
			.catch((error) => {
				if (axios.isAxiosError(error) && error.response?.status === 401) {
					navigate(ROUTES.AUTH, { replace: true })
					return
				}
				setBook(null)
			})
			.finally(() => setIsLoading(false))
	}, [bookId, navigate])

	return { book, isLoading }
}
