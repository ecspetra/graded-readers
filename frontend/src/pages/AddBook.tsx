import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageLoader from '../components/Elements/SVGElements/PageLoader'
import DownloadBookForm from '../components/Forms/DownloadBookForm'
import ProcessingBookForm from '../components/Forms/ProcessingBookForm'
import UploadBookForm from '../components/Forms/UploadBookForm/UploadBookForm'
import Title from '../components/Title/Title'
import {
	BOOK_CONVERSION_STEPS,
	CONVERSION_STEPS_COUNT,
	type ConversionStep,
} from '../config/bookConversionSteps'
import { useBookQuery } from '../hooks/useBookQuery'
import type { ApiBookDetail } from '../types/book'

interface ConversionInfo {
	bookId: string
	gradedVersionId: string
}

const AddBook = () => {
	const [searchParams] = useSearchParams()
	const existingBookId = searchParams.get('book')
	const { data: existingBook, isLoading: isExistingBookLoading } = useBookQuery(existingBookId)
	const [step, setStep] = useState<ConversionStep>(1)
	const [conversionInfo, setConversionInfo] = useState<ConversionInfo | null>(null)
	const [convertedBook, setConvertedBook] = useState<ApiBookDetail | null>(null)

	const { title, description } = BOOK_CONVERSION_STEPS[step]
	const stepParams = { bookTitle: step === 3 ? convertedBook?.title : undefined }

	const renderStep = () => {
		if (step === 1) {
			if (existingBookId && isExistingBookLoading) return <PageLoader />
			return (
				<UploadBookForm
					existingBook={existingBook?.isOwner ? existingBook : null}
					onNext={(bookId, gradedVersionId) => {
						setConversionInfo({ bookId, gradedVersionId })
						setStep(2)
					}}
				/>
			)
		}
		if (!conversionInfo) return null
		if (step === 2) {
			return (
				<ProcessingBookForm
					bookId={conversionInfo.bookId}
					gradedVersionId={conversionInfo.gradedVersionId}
					onNext={(book) => {
						setConvertedBook(book)
						setStep(3)
					}}
				/>
			)
		}
		return (
			convertedBook && (
				<DownloadBookForm book={convertedBook} gradedVersionId={conversionInfo.gradedVersionId} />
			)
		)
	}

	return (
		<div className="relative flex flex-col flex-1 justify-center items-center self-center w-full">
			<div className="mb-6 sm:mb-8 lg:mb-10 text-center">
				<Title titleType="h1" className="mb-3 sm:mb-4">
					{title(stepParams)}
				</Title>
				<p className="mx-auto mb-4 sm:mb-6 lg:mb-8 max-w-2xl font-medium text-ink-muted text-base lg:text-lg">
					{description(stepParams)}
				</p>
				<span
					className="px-3 py-1 rounded-full font-extrabold text-accent text-sm"
					aria-live="polite"
				>
					Step {step} of {CONVERSION_STEPS_COUNT}
				</span>
			</div>
			{renderStep()}
		</div>
	)
}

export default AddBook
