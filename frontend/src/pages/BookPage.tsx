import { isAxiosError } from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import BookCoverPanel from '../components/BookPage/components/BookCoverPanel'
import BookDescription from '../components/BookPage/components/BookDescription'
import BookHeading from '../components/BookPage/components/BookHeading'
import BookInfoCards from '../components/BookPage/components/BookInfoCards'
import BookVocabularySection from '../components/BookPage/components/BookVocabularySection'
import ReadingOptionsCard from '../components/BookPage/components/ReadingOptionsCard/ReadingOptionsCard'
import { BookPageContext } from '../components/BookPage/context/BookPageContext'
import Button from '../components/Elements/Button/Button'
import ArrowIcon from '../components/Elements/SVGElements/ArrowIcon'
import Loader from '../components/Elements/SVGElements/Loader'
import { getBookPageBackTarget, goTo } from '../handlers/navigationHandlers'
import { useAuth } from '../hooks/useAuth'
import { useBookQuery } from '../hooks/useBookQuery'
import { useFromListParam } from '../hooks/useFromListParam'
import NotFound from './NotFound'

const BookPage: React.FC = () => {
	const { bookId } = useParams<{ bookId: string }>()
	const navigate = useNavigate()
	const fromList = useFromListParam()
	const { user } = useAuth()
	const { data: book, isLoading, error } = useBookQuery(bookId)

	const getBackButtonLink = () => goTo(navigate, getBookPageBackTarget(fromList))

	if (isLoading) return <Loader classNames="flex-1" />
	if (!book) {
		const isNotFound = !error || (isAxiosError(error) && error.response?.status === 404)
		return isNotFound ? <NotFound /> : <Loader classNames="flex-1" />
	}

	return (
		<BookPageContext.Provider value={book}>
			<div className="z-10 mx-auto w-full max-w-5xl">
				<Button
					buttonType="text"
					buttonIcon={<ArrowIcon classNames="rotate-180" />}
					classNames="mr-auto mb-6 lg:mb-8"
					onClick={getBackButtonLink}
				>
					Back
				</Button>
			</div>
			<div className="z-10 flex mx-auto w-full max-w-5xl">
				<div className="flex lg:flex-row flex-col justify-between items-stretch gap-8 lg:gap-12 w-full">
					<BookCoverPanel />
					<div className="flex flex-col justify-start w-full min-w-0">
						<BookHeading />
						<BookDescription />
						<BookInfoCards />
						<ReadingOptionsCard />
						{user && <BookVocabularySection />}
					</div>
				</div>
			</div>
		</BookPageContext.Provider>
	)
}

export default BookPage
