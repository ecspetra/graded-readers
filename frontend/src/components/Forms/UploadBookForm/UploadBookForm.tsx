import { useState } from 'react'
import {
	DEFAULT_LANGUAGE_LEVEL,
	isLanguageLevel,
	LANGUAGE_LEVELS,
	type LanguageLevel,
} from '../../../config/languageLevelFilters'
import { DEFAULT_TARGET_LANGUAGE } from '../../../config/languages'
import {
	requireAuthAndVerifiedEmail,
	requireConversionAllowance,
} from '../../../config/modalGuards'
import { useAuth } from '../../../hooks/useAuth'
import { useBookLevel } from '../../../hooks/useBookLevel'
import { useGuardedAction } from '../../../hooks/useGuardedAction'
import type { ApiBookDetail } from '../../../types/book'
import Button from '../../Elements/Button/Button'
import ConversionsLeftNote from '../../Elements/ConversionsLeftNote/ConversionsLeftNote'
import Dragger from '../../Elements/Dragger/Dragger'
import LevelRadioOptions from '../../Elements/LevelRadioOptions/LevelRadioOptions'
import IconTile from '../../Elements/SVGElements/IconTile'
import LevelIcon from '../../Elements/SVGElements/LevelIcon'
import Loader from '../../Elements/SVGElements/Loader'
import MagicIcon from '../../Elements/SVGElements/MagicIcon'
import Title from '../../Title/Title'
import PanelCard from '../PanelCard'
import LanguagePair from './LanguagePair'
import SelectedBook from './SelectedBook'
import SourceLevel from './SourceLevel'
import UploadPrompt from './UploadPrompt'
import { useBookConversion } from './useBookConversion'
import { EPUB_ACCEPT, useBookUpload } from './useBookUpload'

interface UploadBookFormProps {
	existingBook?: ApiBookDetail | null
	onNext: (bookId: string, gradedVersionId: string) => void
}

const resolveTargetLevel = (chosen: LanguageLevel, sourceLevel: string) =>
	chosen === sourceLevel
		? (LANGUAGE_LEVELS.find((level) => level !== sourceLevel) ?? chosen)
		: chosen

const UploadBookForm = ({ existingBook = null, onNext }: UploadBookFormProps) => {
	const { user } = useAuth()
	const runGuarded = useGuardedAction()
	const { uploadedBook, isUploading, uploadBook, removeUploadedBook } = useBookUpload()
	const { isConverting, convertBook } = useBookConversion(onNext)
	const [chosenLevel, setChosenLevel] = useState<LanguageLevel>(DEFAULT_LANGUAGE_LEVEL)
	const [targetLanguage, setTargetLanguage] = useState<string>(DEFAULT_TARGET_LANGUAGE)

	const book = existingBook ?? uploadedBook
	const { level: sourceLevel, status: sourceLevelStatus } = useBookLevel(book)
	const targetLevel = resolveTargetLevel(chosenLevel, sourceLevel)

	const renderDraggerContent = () => {
		if (isUploading) {
			return <Loader text="Uploading your book. Please wait" loaderFinishColor="var(--accent)" />
		}
		if (!book) return <UploadPrompt />
		return (
			<SelectedBook
				title={book.title}
				onRemove={uploadedBook ? () => void removeUploadedBook() : undefined}
			/>
		)
	}

	return (
		<div className="z-10 flex flex-col items-center gap-6 sm:gap-8 w-full max-w-3xl">
			<PanelCard
				header={
					<>
						<IconTile icon={<MagicIcon />} />
						<div className="min-w-0">
							<Title titleType="h5" as="h2">
								Book Transformer
							</Title>
							<p className="font-medium text-ink-muted text-sm">
								Upload a book and convert it to your target language level
							</p>
						</div>
					</>
				}
			>
				{book && !isUploading && <SourceLevel level={sourceLevel} status={sourceLevelStatus} />}
				<Dragger
					accept={EPUB_ACCEPT}
					label="Upload an EPUB book"
					disabled={isUploading || Boolean(book)}
					onFileSelect={(file) => runGuarded(requireAuthAndVerifiedEmail, () => uploadBook(file))}
					hasUploadedFiles={Boolean(book)}
					className={book ? 'mb-6 sm:mb-10' : undefined}
				>
					{renderDraggerContent()}
				</Dragger>
				{book && (
					<div className="flex flex-col items-center">
						<LanguagePair
							sourceLanguage={book.language}
							targetLanguage={targetLanguage}
							onTargetChange={setTargetLanguage}
						/>
						<LevelRadioOptions
							value={targetLevel}
							onChange={setChosenLevel}
							disabledOption={isLanguageLevel(sourceLevel) ? sourceLevel : undefined}
							label="Target Proficiency Level (CEFR)"
							labelIcon={<LevelIcon className="size-5" />}
						/>
						<Button
							variant="primary"
							className="max-sm:w-full"
							onClick={() =>
								runGuarded(requireConversionAllowance, () =>
									convertBook(book.id, { level: targetLevel, language: targetLanguage }),
								)
							}
							disabled={isUploading}
							isLoading={isConverting}
						>
							Convert book
						</Button>
					</div>
				)}
			</PanelCard>
			{user && <ConversionsLeftNote className="mx-auto" />}
		</div>
	)
}

export default UploadBookForm
