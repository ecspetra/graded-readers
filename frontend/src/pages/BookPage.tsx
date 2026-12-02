import { useNavigate, useParams } from 'react-router-dom'
import { isNotFoundError } from '../api/errors'
import BookCoverPanel from '../components/BookPage/components/BookCoverPanel'
import BookDescription from '../components/BookPage/components/BookDescription'
import BookHeading from '../components/BookPage/components/BookHeading'
import BookInfoCards from '../components/BookPage/components/BookInfoCards'
import BookVocabularySection from '../components/BookPage/components/BookVocabularySection'
import ReadingOptionsCard from '../components/BookPage/components/ReadingOptionsCard/ReadingOptionsCard'
import { BookPageContext } from '../components/BookPage/context/BookPageContext'
import Button from '../components/Elements/Button/Button'
import ArrowIcon from '../components/Elements/SVGElements/ArrowIcon'
import PageLoader from '../components/Elements/SVGElements/PageLoader'
import ErrorState from '../components/PageLayout/ErrorState'
import { getBookPageBackTarget, goTo } from '../handlers/navigationHandlers'
import { useBookQuery } from '../hooks/useBookQuery'
import { useFromListParam } from '../hooks/useFromListParam'
import NotFound from './NotFound'

const BookPage = () => {
	const { bookId } = useParams<{ bookId: string }>()
	const navigate = useNavigate()
	const fromList = useFromListParam()
	const { data: book, isLoading, error, refetch } = useBookQuery(bookId)

	if (isLoading) return <PageLoader />
	if (!book) {
		return !error || isNotFoundError(error) ? (
			<NotFound />
		) : (
			<ErrorState
				title="Couldn’t load the book"
				text="Check your connection and try again."
				onRetry={() => void refetch()}
			/>
		)
	}

	return (
		<BookPageContext.Provider value={book}>
			<div className="z-10 mx-auto w-full max-w-5xl">
				<Button
					variant="text"
					icon={<ArrowIcon className="rotate-180" />}
					className="mb-6 lg:mb-8"
					onClick={() => goTo(navigate, getBookPageBackTarget(fromList))}
				>
					Back
				</Button>
				<div className="flex lg:flex-row flex-col justify-between items-stretch gap-8 lg:gap-12 w-full">
					<BookCoverPanel />
					<div className="flex flex-col w-full min-w-0">
						<BookHeading />
						<BookDescription />
						<BookInfoCards />
						<ReadingOptionsCard />
						<BookVocabularySection />
					</div>
				</div>
			</div>
		</BookPageContext.Provider>
	)
}

export default BookPage
