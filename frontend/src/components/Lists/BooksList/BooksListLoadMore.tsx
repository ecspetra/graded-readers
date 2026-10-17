import Button from '../../Elements/Button/Button'
import { useBooksListContext } from './context'

interface BooksListLoadMoreProps {
	classNames?: string
}

const BooksListLoadMore: React.FC<BooksListLoadMoreProps> = ({
	classNames = 'w-fit mx-auto mt-4',
}) => {
	const { isLoading, canExpand, expand, hasNextPage, loadMore } = useBooksListContext()

	if (!canExpand && !hasNextPage) {
		return null
	}

	return (
		<Button
			buttonType="default"
			buttonSize="small"
			classNames={classNames}
			onClick={canExpand ? expand : loadMore}
			isDisabled={isLoading}
			isLoading={isLoading}
		>
			Show more
		</Button>
	)
}

export default BooksListLoadMore
