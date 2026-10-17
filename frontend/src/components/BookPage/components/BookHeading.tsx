import { useNavigate } from 'react-router-dom'
import { formatAuthors } from '../../../handlers/bookHandlers'
import { ROUTES } from '../../../constants/routes'
import { useBookPageContext } from '../context/BookPageContext'
import Button from '../../Elements/Button/Button'
import Dropdown from '../../Elements/Dropdown/Dropdown'
import DeleteIcon from '../../Elements/SVGElements/DeleteIcon'
import DotsIcon from '../../Elements/SVGElements/DotsIcon'
import Title from '../../Title/Title'

const BookHeading: React.FC = () => {
	const book = useBookPageContext()
	const navigate = useNavigate()
	const onDeleteBook = () => navigate(ROUTES.PROFILE)

	const menuItems = [
		{
			key: 1,
			label: (
				<span className="flex justify-start items-center w-full">
					<DeleteIcon classNames="mr-2" />
					Delete Book
				</span>
			),
			itemClassNames: 'px-3 py-2',
			onSelect: onDeleteBook,
		},
	]

	return (
		<div className="mb-8 w-full">
			<div className="flex justify-between items-start w-full">
				<Title titleType="h2" classNames="!mb-0 break-all text-wrap">
					{book.title}
				</Title>
				<Dropdown
					trigger={<Button buttonType="neutral" buttonIcon={<DotsIcon />} classNames="flex-none" />}
					items={menuItems}
					sideOffset={6}
				/>
			</div>
			<Title titleType="h5" classNames="text-text_secondary_color">
				by {formatAuthors(book.authors)}
			</Title>
		</div>
	)
}

export default BookHeading
