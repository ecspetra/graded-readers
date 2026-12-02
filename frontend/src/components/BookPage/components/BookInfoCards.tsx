import type { ReactNode } from 'react'
import { formatReadingTime } from '../../../handlers/bookHandlers'
import Overline from '../../Elements/Overline/Overline'
import ClockIcon from '../../Elements/SVGElements/ClockIcon'
import GenresIcon from '../../Elements/SVGElements/GenresIcon'
import TagsList from '../../Elements/TagsList/TagsList'
import { useBookPageContext } from '../context/BookPageContext'

interface InfoCard {
	label: string
	icon: ReactNode
	content: ReactNode
}

const BookInfoCards = () => {
	const book = useBookPageContext()

	const cards: InfoCard[] = [
		{
			label: 'Genres',
			icon: <GenresIcon className="size-4 text-ink-muted" />,
			content: book.tags.length ? (
				<TagsList tags={book.tags} className="gap-y-2 mt-auto" />
			) : (
				<span className="block mt-auto font-semibold text-lg">—</span>
			),
		},
		{
			label: 'Reading time',
			icon: <ClockIcon className="size-4 text-ink-muted" />,
			content: (
				<span className="block mt-auto font-semibold text-lg">
					{formatReadingTime(book.readingTimeMinutes)}
				</span>
			),
		},
	]

	return (
		<div className="gap-4 grid sm:grid-cols-2 mb-12">
			{cards.map(({ label, icon, content }) => (
				<div key={label} className="flex flex-col p-5 sm:p-6 card">
					<div className="flex items-center gap-2 mb-4 sm:mb-6">
						{icon}
						<Overline>{label}</Overline>
					</div>
					{content}
				</div>
			))}
		</div>
	)
}

export default BookInfoCards
