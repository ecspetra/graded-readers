import { useQueryClient } from '@tanstack/react-query'
import emptyBookImage from '../../../../../assets/empty-book-image.svg'
import { useBookConversionProgress } from '../../../../../hooks/useBookConversionProgress'
import { type BookListItem } from '../../../../../types/book'
import LogoAnimatedIcon from '../../../../Elements/SVGElements/LogoAnimatedIcon/LogoAnimatedIcon'
import BookCardParts from '../compound/BookCardParts'
import { bookQueryKeys } from '../../../../../api/queryKeys'

interface BookCardInConversionProcessProps {
	book: BookListItem
	isShowLevelBadge?: boolean
}

const BookCardInConversionProcess = ({
	book,
	isShowLevelBadge = false,
}: BookCardInConversionProcessProps) => {
	const queryClient = useQueryClient()

	const { displayedProgress } = useBookConversionProgress(book.id, undefined, {
		onDone: () => void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists }),
	})

	return (
		<BookCardParts.Root book={book} disableLink isUsePadding cardClassNames="h-full card">
			<BookCardParts.Cover classNames="block relative rounded-2xl overflow-hidden">
				<span
					className={`bg-line animate-pulse block w-full h-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-tl-xl rounded-tr-xl`}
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
				{isShowLevelBadge && <BookCardParts.LevelBadge isAbsolutePositioned />}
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
