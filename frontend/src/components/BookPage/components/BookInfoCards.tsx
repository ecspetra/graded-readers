import { useBookPageContext } from '../context/BookPageContext'
import TagsList from '../../Elements/TagsList/TagsList'
import ClockIcon from '../../Elements/SVGElements/ClockIcon'
import GenresIcon from '../../Elements/SVGElements/GenresIcon'

const formatReadingTime = (minutes: number | null): string => {
	if (!minutes) return '—'
	if (minutes < 60) return `${minutes} min`
	const hours = Math.floor(minutes / 60)
	const rest = minutes % 60
	return rest ? `${hours} h ${rest} min` : `${hours} h`
}

const BookInfoCards: React.FC = () => {
	const book = useBookPageContext()

	const cards = [
		{
			label: 'Genres:',
			icon: <GenresIcon classNames="size-4 mr-2 text-ink-muted" />,
			content: book.tags.length ? (
				<TagsList tags={book.tags} classNames="gap-y-2 mt-auto" />
			) : (
				<span className="block mt-auto font-semibold text-lg">—</span>
			),
		},
		{
			label: 'Reading time:',
			icon: <ClockIcon classNames="size-4 mr-2 text-ink-muted" />,
			content: (
				<span className="block mt-auto font-semibold text-lg">
					{formatReadingTime(book.readingTimeMinutes)}
				</span>
			),
		},
	]

	return (
		<div className="flex sm:flex-row flex-col justify-between items-stretch gap-4 mb-12">
			{cards.map(({ label, icon, content }) => (
				<div key={label} className="flex flex-col p-6 w-full sm:max-w-[calc(100%/2)] card">
					<div className="flex justify-start items-center mb-6">
						{icon}
						<span className="block font-extrabold text-ink-muted text-xs uppercase tracking-wider">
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
