import React, { useState } from 'react'
import DownloadBookForm from '../components/Forms/DownloadBookForm'
import ProcessingBookForm from '../components/Forms/ProcessingBookForm'
import UploadBookForm from '../components/Forms/UploadBookForm/UploadBookForm'
import Title from '../components/Title/Title'
import { BOOK_CONVERSION_SEPS, type ConversionStep } from '../config/bookConversionSteps'
import {
	PREVIEW_PROCESSING_BOOK_ID,
	PREVIEW_PROCESSING_GRADED_VERSION_ID,
	getMockBookDetail,
} from '../mocks/demoData'
import { type ApiBookDetail } from '../types/book'

// Fallback so steps 2/3 still render something if this page is entered directly
// on that step (e.g. the initial conversionStep below was hardcoded for a quick
// look) without having gone through a real upload first. Step 2 points at a
// dedicated "processing" fixture (rather than an already-"done" mock book) so
// it doesn't immediately finish and jump to step 3.
const FALLBACK_BOOK = getMockBookDetail(1) ?? null
const FALLBACK_PROCESSING_INFO = {
	bookId: PREVIEW_PROCESSING_BOOK_ID,
	gradedVersionId: PREVIEW_PROCESSING_GRADED_VERSION_ID,
}
const FALLBACK_CONVERSION_INFO = {
	bookId: FALLBACK_BOOK?.id ?? -1,
	gradedVersionId: FALLBACK_BOOK?.gradedVersions[0]?.id ?? -1,
}

const AddBook: React.FC = () => {
	const [conversionStep, setConversionStep] = useState<ConversionStep>(1)
	const [conversionInfo, setConversionInfo] = useState<{
		bookId: number
		gradedVersionId: number
	} | null>(null)
	const [convertedBook, setConvertedBook] = useState<ApiBookDetail | null>(null)

	const title = BOOK_CONVERSION_SEPS[conversionStep]

	const contentParams =
		conversionStep === 3 && convertedBook ? { name: convertedBook.title } : undefined

	const renderStep = () => {
		switch (conversionStep) {
			case 1:
				return (
					<UploadBookForm
						onNext={(bookId, gradedVersionId) => {
							setConversionInfo({ bookId, gradedVersionId })
							setConversionStep(2)
						}}
					/>
				)
			case 2: {
				const info = conversionInfo ?? FALLBACK_PROCESSING_INFO
				return (
					<ProcessingBookForm
						bookId={info.bookId}
						gradedVersionId={info.gradedVersionId}
						onNext={(book) => {
							setConvertedBook(book)
							setConversionStep(3)
						}}
					/>
				)
			}
			case 3: {
				const info = conversionInfo ?? FALLBACK_CONVERSION_INFO
				const book = convertedBook ?? FALLBACK_BOOK
				return book && <DownloadBookForm book={book} gradedVersionId={info.gradedVersionId} />
			}
			default:
				return null
		}
	}

	return (
		<div className="relative flex flex-col flex-1 justify-center items-center self-center w-full h-full min-h-full">
			<div className="mb-10 text-center">
				<Title titleType="h1" classNames="!mb-4">
					{title.title(contentParams)}
				</Title>
				<p className="mx-auto mb-8 max-w-2xl font-medium text-text_secondary_color text-lg">
					{title.description(contentParams)}
				</p>
				<span className="px-3 py-1 rounded-full font-extrabold text-royal_lilac text-sm">
					Step {conversionStep} of 3
				</span>
			</div>
			{renderStep()}
		</div>
	)
}

export default AddBook
