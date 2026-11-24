import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { deleteBookApi, deleteGradedVersionApi } from '../../../api/books'
import { useToastApi } from '../../../api/toast-api'
import { ROUTES } from '../../../constants/routes'
import { formatAuthors } from '../../../handlers/bookHandlers'
import { useOpenModal } from '../../../hooks/useOpenModal'
import { BOOKS_LISTS } from '../../../types/book'
import Button from '../../Elements/Button/Button'
import Dropdown from '../../Elements/Dropdown/Dropdown'
import DeleteIcon from '../../Elements/SVGElements/DeleteIcon'
import DotsIcon from '../../Elements/SVGElements/DotsIcon'
import Title from '../../Title/Title'
import { useBookPageContext } from '../context/BookPageContext'
import { bookQueryKeys } from '../../../api/queryKeys'

const BookHeading = () => {
	const book = useBookPageContext()
	const navigate = useNavigate()
	const openModal = useOpenModal()
	const queryClient = useQueryClient()
	const { toast } = useToastApi()

	const handleDelete = async (versionId: string | null) => {
		try {
			if (versionId) {
				await deleteGradedVersionApi(versionId)
				await queryClient.invalidateQueries({ queryKey: bookQueryKeys.detail(book.id) })
			} else {
				await deleteBookApi(book.id)
				queryClient.removeQueries({ queryKey: bookQueryKeys.detail(book.id) })
				void navigate(`${ROUTES.LIBRARY}?list=${BOOKS_LISTS.my_books.value}`, { replace: true })
			}
			void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })
			toast.success(versionId ? 'The version was deleted' : 'The book was deleted')
		} catch {
			toast.error('Could not delete. Please try again.')
		}
	}

	const menuItems = [
		{
			key: 'delete',
			label: (
				<span className="flex items-center w-full">
					<DeleteIcon classNames="mr-2" />
					Delete Book
				</span>
			),
			itemClassNames: 'px-3 py-2',
			onSelect: () => openModal('deleteBook', { book, onConfirm: handleDelete }),
		},
	]

	return (
		<div className="mb-8 w-full">
			<div className="flex justify-between items-start gap-4 w-full">
				<Title titleType="h2" classNames="!mb-0 break-words text-wrap min-w-0">
					{book.title}
				</Title>
				{book.isOwner && (
					<Dropdown
						trigger={
							<Button
								buttonType="neutral"
								buttonIcon={<DotsIcon />}
								classNames="flex-none"
								aria-label="Book actions"
							/>
						}
						items={menuItems}
						sideOffset={6}
					/>
				)}
			</div>
			{book.authors.length > 0 && (
				<Title titleType="h5" classNames="text-ink-muted">
					by {formatAuthors(book.authors)}
				</Title>
			)}
		</div>
	)
}

export default BookHeading
