import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { requestGradedVersionApi } from '../../../api/books'
import { getApiErrorCode, getApiErrorMessage } from '../../../api/errors'
import { authQueryKeys } from '../../../api/queryKeys'
import { useInvalidateBook } from '../../../hooks/useReadingState'
import { useToastApi } from '../../../hooks/useToastApi'
import { useModalStore } from '../../../store/useModalStore'
import type { RequestGradedVersionParams } from '../../../types/book'

export const useBookConversion = (
	onRequested: (bookId: string, gradedVersionId: string) => void,
) => {
	const { toast } = useToastApi()
	const queryClient = useQueryClient()
	const invalidateBook = useInvalidateBook()
	const openPropslessModal = useModalStore((state) => state.openPropslessModal)
	const [isConverting, setIsConverting] = useState(false)

	const convertBook = async (bookId: string, target: RequestGradedVersionParams) => {
		setIsConverting(true)
		try {
			const gradedVersion = await requestGradedVersionApi(bookId, target)
			invalidateBook(bookId, { includeAccount: true })
			onRequested(bookId, gradedVersion.id)
		} catch (error) {
			if (getApiErrorCode(error) === 'conversion_limit_reached') {
				void queryClient.invalidateQueries({ queryKey: authQueryKeys.account })
				openPropslessModal('outOfCredits')
			} else {
				toast.error(getApiErrorMessage(error))
			}
		} finally {
			setIsConverting(false)
		}
	}

	return { isConverting, convertBook }
}
