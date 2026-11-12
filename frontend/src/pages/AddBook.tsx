import React, { useState } from 'react'
import DownloadBookForm from '../components/Forms/DownloadBookForm'
import ProcessingBookForm from '../components/Forms/ProcessingBookForm'
import UploadBookForm from '../components/Forms/UploadBookForm/UploadBookForm'
import Title from '../components/Title/Title'
import { BOOK_CONVERSION_SEPS, type ConversionStep } from '../config/bookConversionSteps'
import { type ApiBookDetail } from '../types/book'

const AddBook: React.FC = () => {
	const [conversionStep, setConversionStep] = useState<ConversionStep>(1)
	const [conversionInfo, setConversionInfo] = useState<{
		bookId: string
		gradedVersionId: string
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
			case 2:
				return (
					conversionInfo && (
						<ProcessingBookForm
							bookId={conversionInfo.bookId}
							gradedVersionId={conversionInfo.gradedVersionId}
							onNext={(book) => {
								setConvertedBook(book)
								setConversionStep(3)
							}}
						/>
					)
				)
			case 3:
				return (
					conversionInfo &&
					convertedBook && (
						<DownloadBookForm
							book={convertedBook}
							gradedVersionId={conversionInfo.gradedVersionId}
						/>
					)
				)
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
				<p className="mx-auto mb-8 max-w-2xl font-medium text-ink-muted text-lg">
					{title.description(contentParams)}
				</p>
				<span className="px-3 py-1 rounded-full font-extrabold text-accent text-sm">
					Step {conversionStep} of 3
				</span>
			</div>
			{renderStep()}
		</div>
	)
}

export default AddBook
