import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { deleteBookApi, requestGradedVersionApi, uploadBookApi } from '../../../api/books'
import { getApiErrorCode, getApiErrorMessage } from '../../../api/errors'
import { authQueryKeys, bookQueryKeys } from '../../../api/queryKeys'
import {
	DEFAULT_LANGUAGE_LEVEL,
	getLevelLabel,
	isLanguageLevel,
	LANGUAGE_LEVELS,
	type LanguageLevel,
} from '../../../config/languageLevelFilters'
import { DEFAULT_TARGET_LANGUAGE } from '../../../config/languages'
import {
	requireAuthAndVerifiedEmail,
	requireConversionAllowance,
} from '../../../config/modalGuards'
import { CONVERTIBLE_LANGUAGE_CODES, getLanguageName } from '../../../handlers/languageHandlers'
import { useAuth } from '../../../hooks/useAuth'
import {
	type BookLevelStatus,
	MIN_WORDS_FOR_LEVEL,
	useBookLevel,
} from '../../../hooks/useBookLevel'
import { useGuardedAction } from '../../../hooks/useGuardedAction'
import { useToastApi } from '../../../hooks/useToastApi'
import { useModalStore } from '../../../store/useModalStore'
import type { ApiBookDetail } from '../../../types/book'
import Button from '../../Elements/Button/Button'
import ConversionsLeftNote from '../../Elements/ConversionsLeftNote/ConversionsLeftNote'
import Dragger from '../../Elements/Dragger/Dragger'
import FieldLabel from '../../Elements/FieldLabel/FieldLabel'
import Label from '../../Elements/Label/Label'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import LevelRadioOptions from '../../Elements/LevelRadioOptions/LevelRadioOptions'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import DeleteIcon from '../../Elements/SVGElements/DeleteIcon'
import IconTile from '../../Elements/SVGElements/IconTile'
import LanguageIcon from '../../Elements/SVGElements/LanguageIcon'
import LevelIcon from '../../Elements/SVGElements/LevelIcon'
import Loader from '../../Elements/SVGElements/Loader'
import MagicIcon from '../../Elements/SVGElements/MagicIcon'
import TickIcon from '../../Elements/SVGElements/TickIcon'
import Title from '../../Title/Title'
import PanelCard from '../PanelCard'

interface UploadBookFormProps {
	existingBook?: ApiBookDetail | null
	onNext: (bookId: string, gradedVersionId: string) => void
}

const MAX_FILE_SIZE_MB = 10
const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024
const EPUB_MIME_TYPE = 'application/epub+zip'

const SOURCE_LEVEL_TEXT: Record<Exclude<BookLevelStatus, 'detected'>, string> = {
	detecting: 'Detecting…',
	'too-short': `Not enough text (${MIN_WORDS_FOR_LEVEL}+ words needed)`,
	failed: 'Not detected',
}

const isEpubFile = (file: File) =>
	file.type === EPUB_MIME_TYPE || file.name.toLowerCase().endsWith('.epub')

const getFileError = (file: File) => {
	if (!isEpubFile(file)) return `${file.name} is not an EPUB file.`
	if (file.size > MAX_FILE_SIZE) return `${file.name} is larger than ${MAX_FILE_SIZE_MB} MB.`
	return null
}

const resolveTargetLevel = (chosen: LanguageLevel, disabled: LanguageLevel | undefined) =>
	chosen === disabled ? (LANGUAGE_LEVELS.find((level) => level !== disabled) ?? chosen) : chosen

const UploadBookForm = ({ existingBook = null, onNext }: UploadBookFormProps) => {
	const { toast } = useToastApi()
	const queryClient = useQueryClient()
	const runGuarded = useGuardedAction()
	const openPropslessModal = useModalStore((state) => state.openPropslessModal)
	const { user } = useAuth()

	const [uploadedBook, setUploadedBook] = useState<ApiBookDetail | null>(null)
	const [isUploading, setIsUploading] = useState(false)
	const [isConverting, setIsConverting] = useState(false)
	const [chosenLevel, setChosenLevel] = useState<LanguageLevel>(DEFAULT_LANGUAGE_LEVEL)
	const [targetLanguage, setTargetLanguage] = useState<string>(DEFAULT_TARGET_LANGUAGE)

	const book = existingBook ?? uploadedBook
	const { level: sourceLevel, status: sourceLevelStatus } = useBookLevel(book)
	const disabledLevel = isLanguageLevel(sourceLevel) ? sourceLevel : undefined
	const selectedLevel = resolveTargetLevel(chosenLevel, disabledLevel)

	const invalidateAfterChange = (bookId?: string) => {
		void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })
		if (bookId) {
			void queryClient.invalidateQueries({ queryKey: authQueryKeys.account })
			void queryClient.invalidateQueries({ queryKey: bookQueryKeys.detail(bookId) })
		}
	}

	const handleConversion = async () => {
		if (!book || !targetLanguage) return

		setIsConverting(true)
		try {
			const gradedVersion = await requestGradedVersionApi(book.id, {
				level: selectedLevel,
				language: targetLanguage,
			})
			invalidateAfterChange(book.id)
			onNext(book.id, gradedVersion.id)
		} catch (error) {
			if (getApiErrorCode(error) === 'conversion_limit_reached') {
				void queryClient.invalidateQueries({ queryKey: authQueryKeys.account })
				openPropslessModal('outOfCredits')
			} else {
				toast.error(getApiErrorMessage(error))
			}
		} finally {
			setIsConverting(false)
		}
	}

	const uploadFile = async (file: File) => {
		const fileError = getFileError(file)
		if (fileError) {
			toast.error(fileError)
			return
		}

		setIsUploading(true)
		try {
			const newBook = await uploadBookApi(file)
			setUploadedBook(newBook)
			invalidateAfterChange()
			toast.success({
				title: 'Upload complete',
				description: `${newBook.title} was added to My Books.`,
			})
		} catch (error) {
			toast.error(getApiErrorMessage(error))
		} finally {
			setIsUploading(false)
		}
	}

	const handleRemoveUploaded = async () => {
		if (!uploadedBook) return
		const bookId = uploadedBook.id
		setUploadedBook(null)
		try {
			await deleteBookApi(bookId)
			invalidateAfterChange()
		} catch {
			toast.warning('The book could not be removed. You can delete it from My Books.')
		}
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
				{!isUploading && book && (
					<div className="flex flex-wrap justify-center items-center gap-2 mb-5 text-center">
						<Title titleType="h4" as="h3" className="mb-0">
							Source level
						</Title>
						<span className="bg-solid px-3 py-1 rounded-full font-extrabold text-on-solid text-sm">
							{sourceLevelStatus === 'detected'
								? getLevelLabel(sourceLevel)
								: SOURCE_LEVEL_TEXT[sourceLevelStatus]}
						</span>
					</div>
				)}
				<Dragger
					accept=".epub,application/epub+zip"
					label="Upload an EPUB book"
					disabled={isUploading || Boolean(book)}
					onFileSelect={(file) => runGuarded(requireAuthAndVerifiedEmail, () => uploadFile(file))}
					hasUploadedFiles={Boolean(book)}
					className={book ? 'mb-6 sm:mb-10' : undefined}
				>
					{isUploading ? (
						<Loader text="Uploading your book. Please wait" loaderFinishColor="var(--accent)" />
					) : book ? (
						<div className="relative flex flex-col justify-center items-center bg-subtle p-4 rounded-xl">
							<span className="relative mb-4">
								<IconTile
									icon={<BooksFinishedIcon />}
									iconColor="var(--palette-sunset-glow)"
									size="large"
								/>
								<span className="-bottom-3 left-1/2 absolute flex justify-center items-center bg-solid rounded-full size-5 -translate-x-1/2">
									<TickIcon className="size-3" color="var(--on-solid)" />
								</span>
							</span>
							<span className="px-10 font-medium text-ink-muted text-sm text-center break-words">
								{book.title}
							</span>
							{uploadedBook && (
								<Button
									variant="transparent"
									size="small"
									icon={<DeleteIcon color="var(--ink-muted)" />}
									onClick={(event) => {
										event.stopPropagation()
										void handleRemoveUploaded()
									}}
									className="top-2 right-2 absolute"
									aria-label="Remove the uploaded book"
								/>
							)}
						</div>
					) : (
						<div className="flex flex-col items-center text-center">
							<IconTile
								icon={<BooksFinishedIcon />}
								variant="subtle"
								size="large"
								className="mb-4"
							/>
							<Title titleType="h5" as="p">
								<span className="max-sm:hidden">Drag & drop your book here</span>
								<span className="sm:hidden">Choose a book to upload</span>
							</Title>
							<span className="mb-4 font-medium text-ink-muted text-sm">
								<span className="max-sm:hidden">or click to browse local files</span>
								<span className="sm:hidden">Tap to browse your files</span>
							</span>
							<span className="inline-flex flex-wrap justify-center items-center gap-1 font-medium text-ink-muted text-sm">
								Support for <Label labelType="file">EPUB</Label> files up to {MAX_FILE_SIZE_MB}MB
							</span>
						</div>
					)}
				</Dragger>
				{book && (
					<div className="flex flex-col items-center">
						<div className="relative flex sm:flex-row flex-col justify-between sm:items-center gap-4 sm:gap-8 mb-7 p-4 border border-line rounded-2xl w-full">
							<div className="flex flex-col w-full min-w-0">
								<FieldLabel icon={<LanguageIcon className="size-5" />} className="mb-1">
									Source Language
								</FieldLabel>
								<div className="flex flex-wrap items-center gap-x-1 min-h-10">
									<span className="font-semibold">{getLanguageName(book.language)}</span>
									<span className="text-ink-muted text-sm">(Detected automatically)</span>
								</div>
							</div>
							<span
								aria-hidden="true"
								className="max-sm:hidden top-1/2 left-1/2 absolute bg-line w-px h-full -translate-x-1/2 -translate-y-1/2"
							/>
							<LanguageSelect
								languages={CONVERTIBLE_LANGUAGE_CODES}
								value={targetLanguage}
								onChange={setTargetLanguage}
								label="Target Language"
								labelIcon={<LanguageIcon className="size-5" />}
								allowClear={false}
							/>
						</div>
						<LevelRadioOptions
							value={selectedLevel}
							onChange={setChosenLevel}
							disabledOption={disabledLevel}
							label="Target Proficiency Level (CEFR)"
							labelIcon={<LevelIcon className="size-5" />}
						/>
						<Button
							variant="primary"
							className="max-sm:w-full"
							onClick={() => runGuarded(requireConversionAllowance, handleConversion)}
							disabled={isUploading || !targetLanguage}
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
