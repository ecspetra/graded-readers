import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { deleteBookApi, deleteGradedVersionApi } from '../../../api/books'
import { bookQueryKeys } from '../../../api/queryKeys'
import { ROUTE_PATHS } from '../../../constants/routes'
import { formatAuthors } from '../../../handlers/bookHandlers'
import { useOpenModal } from '../../../hooks/useOpenModal'
import { useToastApi } from '../../../hooks/useToastApi'
import { BOOKS_LISTS } from '../../../types/book'
import Button from '../../Elements/Button/Button'
import Dropdown from '../../Elements/Dropdown/Dropdown'
import DeleteIcon from '../../Elements/SVGElements/DeleteIcon'
import DotsIcon from '../../Elements/SVGElements/DotsIcon'
import Title from '../../Title/Title'
import { useBookPageContext } from '../context/BookPageContext'

const BookHeading = () => {
	const book = useBookPageContext()
	const navigate = useNavigate()
	const openModal = useOpenModal()
	const queryClient = useQueryClient()
	const { toast } = useToastApi()

	const handleDelete = async (versionId: string | null) => {
		if (versionId) {
			await deleteGradedVersionApi(versionId)
			await queryClient.invalidateQueries({ queryKey: bookQueryKeys.detail(book.id) })
		} else {
			await deleteBookApi(book.id)
			queryClient.removeQueries({ queryKey: bookQueryKeys.detail(book.id) })
			void navigate(ROUTE_PATHS.library(BOOKS_LISTS.my_books.value), { replace: true })
		}
		void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })
		toast.success(versionId ? 'The version was deleted' : 'The book was deleted')
	}

	return (
		<div className="mb-8 w-full">
			<div className="flex justify-between items-start gap-4 w-full">
				<Title titleType="h2" as="h1" className="mb-0 min-w-0 break-words">
					{book.title}
				</Title>
				{book.isOwner && (
					<Dropdown
						trigger={
							<Button
								variant="neutral"
								icon={<DotsIcon />}
								className="flex-none max-sm:size-[38px]"
								aria-label="Book actions"
							/>
						}
						items={[
							{
								key: 'delete',
								label: (
									<span className="flex items-center gap-2 w-full">
										<DeleteIcon className="size-5" />
										Delete Book
									</span>
								),
								className: 'px-3 py-2',
								onSelect: () => openModal('deleteBook', { book, onConfirm: handleDelete }),
							},
						]}
					/>
				)}
			</div>
			{book.authors.length > 0 && (
				<p className="mt-2 font-bold text-ink-muted text-lg">by {formatAuthors(book.authors)}</p>
			)}
		</div>
	)
}

export default BookHeading
