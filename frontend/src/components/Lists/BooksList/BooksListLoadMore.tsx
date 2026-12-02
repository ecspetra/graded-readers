import { cn } from '../../../lib/cn'
import Button from '../../Elements/Button/Button'
import { useBooksListContext } from './context'

interface BooksListLoadMoreProps {
	className?: string
}

const BooksListLoadMore = ({ className }: BooksListLoadMoreProps) => {
	const { isLoading, canExpand, expand, hasNextPage, loadMore } = useBooksListContext()

	if (!canExpand && !hasNextPage) return null

	return (
		<Button
			variant="default"
			size="small"
			className={cn('mx-auto mt-6 w-fit', className)}
			onClick={canExpand ? expand : loadMore}
			isLoading={isLoading}
		>
			Show more
		</Button>
	)
}

export default BooksListLoadMore
