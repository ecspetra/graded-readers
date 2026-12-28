import type { MouseEvent } from 'react'
import { cn } from '../../../lib/cn'
import Button from '../../Elements/Button/Button'
import ButtonLink from '../../Elements/Button/ButtonLink'
import { useBooksListContext } from './context'

interface BooksListLoadMoreProps {
	className?: string
}

const BooksListLoadMore = ({ className }: BooksListLoadMoreProps) => {
	const { isLoading, canExpand, expand, hasNextPage, nextPagePath, loadMore } =
		useBooksListContext()

	if (!canExpand && !hasNextPage) return null

	const buttonClassName = cn('mx-auto mt-6 w-fit', className)

	const loadMoreInPlace = (event: MouseEvent) => {
		const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey
		if (opensNewTab) return
		event.preventDefault()
		loadMore()
	}

	// A link, so that crawlers can follow it to the next page
	if (nextPagePath && !canExpand && !isLoading) {
		return (
			<ButtonLink
				to={nextPagePath}
				variant="default"
				size="small"
				className={buttonClassName}
				onClick={loadMoreInPlace}
			>
				Show more
			</ButtonLink>
		)
	}

	return (
		<Button
			variant="default"
			size="small"
			className={buttonClassName}
			onClick={canExpand ? expand : loadMore}
			isLoading={isLoading}
		>
			Show more
		</Button>
	)
}

export default BooksListLoadMore
