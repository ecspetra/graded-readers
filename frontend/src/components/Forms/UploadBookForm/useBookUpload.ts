import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { deleteBookApi, uploadBookApi } from '../../../api/books'
import { getApiErrorMessage } from '../../../api/errors'
import { bookQueryKeys } from '../../../api/queryKeys'
import { useToastApi } from '../../../hooks/useToastApi'
import type { ApiBookDetail } from '../../../types/book'

export const MAX_FILE_SIZE_MB = 10
const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024
const EPUB_MIME_TYPE = 'application/epub+zip'
export const EPUB_ACCEPT = `.epub,${EPUB_MIME_TYPE}`

const isEpubFile = (file: File) =>
	file.type === EPUB_MIME_TYPE || file.name.toLowerCase().endsWith('.epub')

const getFileError = (file: File) => {
	if (!isEpubFile(file)) return `${file.name} is not an EPUB file.`
	if (file.size > MAX_FILE_SIZE) return `${file.name} is larger than ${MAX_FILE_SIZE_MB} MB.`
	return null
}

export const useBookUpload = () => {
	const { toast } = useToastApi()
	const queryClient = useQueryClient()
	const [uploadedBook, setUploadedBook] = useState<ApiBookDetail | null>(null)
	const [isUploading, setIsUploading] = useState(false)

	const refreshBookLists = () =>
		void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })

	const uploadBook = async (file: File) => {
		const fileError = getFileError(file)
		if (fileError) {
			toast.error(fileError)
			return
		}

		setIsUploading(true)
		try {
			const book = await uploadBookApi(file)
			setUploadedBook(book)
			refreshBookLists()
			toast.success({
				title: 'Upload complete',
				description: `${book.title} was added to My Books.`,
			})
		} catch (error) {
			toast.error(getApiErrorMessage(error))
		} finally {
			setIsUploading(false)
		}
	}

	const removeUploadedBook = async () => {
		if (!uploadedBook) return
		setUploadedBook(null)
		try {
			await deleteBookApi(uploadedBook.id)
			refreshBookLists()
		} catch {
			toast.warning('The book could not be removed. You can delete it from My Books.')
		}
	}

	return { uploadedBook, isUploading, uploadBook, removeUploadedBook }
}
