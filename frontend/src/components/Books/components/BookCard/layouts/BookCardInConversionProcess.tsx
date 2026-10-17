import React from 'react'
import emptyBookImage from '../../../../../assets/empty-book-image.svg'
import { useThemeContext } from '../../../../../context/ThemeContext'
import { useBookConversionProgress } from '../../../../../hooks/useBookConversionProgress'
import { type BookListItem } from '../../../../../types/book'
import LogoAnimatedIcon from '../../../../Elements/SVGElements/LogoAnimatedIcon/LogoAnimatedIcon'
import { useBooksListContext } from '../../../../Lists/BooksList/context'
import BookCardParts from '../compound/BookCardParts'

interface BookCardInConversionProcessProps {
	book: BookListItem
}

const BookCardInConversionProcess: React.FC<BookCardInConversionProcessProps> = ({ book }) => {
	const { isLightTheme } = useThemeContext()
	const { updateBook } = useBooksListContext()

	const { displayedProgress } = useBookConversionProgress(book.id, undefined, {
		onDone: (updatedBook) =>
			updateBook(book.id, {
				gradedVersions: updatedBook.gradedVersions.map(({ level, status }) => ({
					level,
					status,
				})),
				isBookLevelsUpdated: true,
			}),
	})

	return (
		<BookCardParts.Root book={book} disableLink isUsePadding cardClassNames="h-full card">
			<BookCardParts.Cover classNames="block relative rounded-2xl overflow-hidden">
				<span
					className={`${isLightTheme ? 'bg-mist_gray' : 'bg-[rgba(var(--color-midnight-plum),1)]'} animate-pulse block w-full h-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-tl-xl rounded-tr-xl`}
				/>
				<img
					src={emptyBookImage}
					crossOrigin="anonymous"
					alt="book-cover"
					className="block opacity-0 rounded-tl-2xl rounded-tr-2xl"
				/>
				<span className="top-1/2 left-1/2 absolute flex flex-col items-center -translate-x-1/2 -translate-y-1/2">
					<LogoAnimatedIcon classNames="w-[48px] opacity-50" />
					<span className="text-xs text-center">
						Converting book.
						<br />
						Please wait...
					</span>
				</span>
				<BookCardParts.LevelBadge isAbsolutePositioned />
			</BookCardParts.Cover>
			<BookCardParts.Body pinFooterToBottom>
				<span className="mb-8">
					<BookCardParts.Tags />
					<BookCardParts.Title />
					<BookCardParts.Authors />
				</span>
				<BookCardParts.Progress
					progress={displayedProgress}
					classNames="mt-auto"
					variant="bookConversionProgressInCard"
				/>
			</BookCardParts.Body>
		</BookCardParts.Root>
	)
}

export default BookCardInConversionProcess
