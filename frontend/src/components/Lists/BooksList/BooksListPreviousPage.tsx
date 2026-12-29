import ButtonLink from '../../Elements/Button/ButtonLink'
import { useBooksListContext } from './context'

const BooksListPreviousPage = () => {
	const { previousPagePath } = useBooksListContext()

	if (!previousPagePath) return null

	return (
		<ButtonLink to={previousPagePath} variant="default" size="small" className="mx-auto mb-6 w-fit">
			Previous page
		</ButtonLink>
	)
}

export default BooksListPreviousPage
