import { useBookPageContext } from '../context/BookPageContext'
import TagsList from '../../Elements/TagsList/TagsList'
import ClockIcon from '../../Elements/SVGElements/ClockIcon'
import GenresIcon from '../../Elements/SVGElements/GenresIcon'

const BookInfoCards: React.FC = () => {
	const book = useBookPageContext()

	const cards = [
		{
			label: 'Genres:',
			icon: <GenresIcon classNames="size-4 mr-2 text-text_secondary_color" />,
			content: <TagsList tags={book.tags} classNames="gap-y-2 mt-auto" />,
		},
		{
			label: 'Reading time:',
			icon: <ClockIcon classNames="size-4 mr-2 text-text_secondary_color" />,
			content: <span className="block mt-auto font-semibold text-lg">{book.readingTime}</span>,
		},
	]

	return (
		<div className="flex justify-between items-stretch gap-4 mb-12">
			{cards.map(({ label, icon, content }) => (
				<div key={label} className="flex flex-col p-6 w-full max-w-[calc(100%/2)] card">
					<div className="flex justify-start items-center mb-6">
						{icon}
						<span className="block font-extrabold text-text_secondary_color text-xs uppercase tracking-wider">
							{label}
						</span>
					</div>
					{content}
				</div>
			))}
		</div>
	)
}

export default BookInfoCards
