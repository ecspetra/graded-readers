import BookCardParts from '../compound/BookCardParts'
import type { BookCardLayoutProps } from '../types'

const BookCardInCompactGrid = ({
	book,
	isShowLevelBadge = false,
	fromList,
	children,
}: BookCardLayoutProps) => (
	<BookCardParts.Root book={book} fromList={fromList} linkClassName="w-full">
		<BookCardParts.Cover>
			<BookCardParts.CoverImage className="shadow-card group-hover:shadow-[0_4px_14px_color-mix(in_oklab,var(--palette-dark-navy)_10%,transparent)] mb-2 rounded-2xl transition-shadow duration-300" />
			{isShowLevelBadge && <BookCardParts.LevelBadge isOverlay />}
		</BookCardParts.Cover>
		<BookCardParts.Title isCompact />
		{children}
	</BookCardParts.Root>
)

export default BookCardInCompactGrid
