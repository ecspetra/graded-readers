import { useQueryClient } from '@tanstack/react-query'
import emptyBookImage from '../../../../../assets/empty-book-image.svg'
import { bookQueryKeys } from '../../../../../api/queryKeys'
import { useBookConversionProgress } from '../../../../../hooks/useBookConversionProgress'
import LogoAnimatedIcon from '../../../../Elements/SVGElements/LogoAnimatedIcon/LogoAnimatedIcon'
import BookCardParts from '../compound/BookCardParts'
import type { BookCardLayoutProps } from '../types'

const BookCardInConversionProcess = ({ book, isShowLevelBadge = false }: BookCardLayoutProps) => {
	const queryClient = useQueryClient()
	const { displayedProgress } = useBookConversionProgress(book.id, undefined, {
		onDone: () => void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists }),
	})

	return (
		<BookCardParts.Root book={book} disableLink cardClassName="p-2 h-full card">
			<BookCardParts.Cover className="rounded-2xl overflow-hidden">
				<span className="absolute inset-0 bg-line rounded-t-xl animate-pulse" />
				<img src={emptyBookImage} alt="" className="block opacity-0 rounded-t-2xl w-full" />
				<span
					role="status"
					className="top-1/2 left-1/2 absolute flex flex-col items-center w-full text-center -translate-x-1/2 -translate-y-1/2"
				>
					<LogoAnimatedIcon className="opacity-50 w-12" />
					<span className="text-xs">
						Converting book.
						<br />
						Please wait...
					</span>
				</span>
				{isShowLevelBadge && <BookCardParts.LevelBadge isOverlay />}
			</BookCardParts.Cover>
			<BookCardParts.Body>
				<span className="mb-8">
					<BookCardParts.Tags />
					<BookCardParts.Title />
					<BookCardParts.Authors />
				</span>
				<BookCardParts.Progress
					percent={displayedProgress}
					variant="conversionInCard"
					isAnimated
					className="mt-auto"
				/>
			</BookCardParts.Body>
		</BookCardParts.Root>
	)
}

export default BookCardInConversionProcess
