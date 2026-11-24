import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useState } from 'react'
import { getApiErrorMessages } from '../../../api/auth'
import { deleteBookApi, requestGradedVersionApi, uploadBookApi } from '../../../api/books'
import { useToastApi } from '../../../api/toast-api'
import {
	getLevelLabel,
	isLanguageLevel,
	LANGUAGE_LEVEL_RADIO_OPTIONS,
	type LanguageLevel,
	DEFAULT_LANGUAGE_LEVEL,
} from '../../../config/languageLevelFilters'
import {
	compose,
	requireAuth,
	requireConversionsLeft,
	requireVerifiedEmail,
} from '../../../config/modalGuards'
import { getConvertibleLanguageCodes, getLanguageName } from '../../../handlers/languageHandlers'
import { useAuth } from '../../../hooks/useAuth'
import {
	type BookLevelStatus,
	MIN_WORDS_FOR_LEVEL,
	useBookLevel,
} from '../../../hooks/useBookLevel'
import { useGuardedAction } from '../../../hooks/useGuardedAction'
import { useModalStore } from '../../../store/useModalStore'
import { type ApiBookDetail } from '../../../types/book'
import Button from '../../Elements/Button/Button'
import ConversionsLeftNote from '../../Elements/ConversionsLeftNote/ConversionsLeftNote'
import Dragger from '../../Elements/Dragger/Dragger'
import Label from '../../Elements/Label/Label'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import LevelRadioOptions from '../../Elements/LevelRadioOptions/LevelRadioOptions'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import DeleteIcon from '../../Elements/SVGElements/DeleteIcon'
import LanguageIcon from '../../Elements/SVGElements/LanguageIcon'
import LevelIcon from '../../Elements/SVGElements/LevelIcon'
import Loader from '../../Elements/SVGElements/Loader'
import MagicIcon from '../../Elements/SVGElements/MagicIcon'
import MulticolorIcon from '../../Elements/SVGElements/MulticolorIcon'
import TickIcon from '../../Elements/SVGElements/TickIcon'
import Title from '../../Title/Title'
import { authQueryKeys, bookQueryKeys } from '../../../api/queryKeys'

interface UploadBookFormProps {
	existingBook?: ApiBookDetail | null
	onNext: (bookId: string, gradedVersionId: string) => void
}

const MAX_FILE_SIZE = 10 * 1024 * 1024

const requireConversionAllowance = compose(
	requireAuth,
	requireVerifiedEmail,
	requireConversionsLeft,
)

const getSourceLevelText = (status: BookLevelStatus, level: string): string => {
	switch (status) {
		case 'detecting':
			return 'Detecting…'
		case 'detected':
			return getLevelLabel(level)
		case 'too-short':
			return `Not enough text (${MIN_WORDS_FOR_LEVEL}+ words needed)`
		case 'failed':
			return 'Not detected'
	}
}

const UploadBookForm = ({ existingBook = null, onNext }: UploadBookFormProps) => {
	const { toast } = useToastApi()
	const queryClient = useQueryClient()
	const runGuarded = useGuardedAction()
	const openPropslessModal = useModalStore((s) => s.openPropslessModal)
	const { user } = useAuth()

	const [uploadedBook, setUploadedBook] = useState<ApiBookDetail | null>(null)
	const book = existingBook ?? uploadedBook
	const [isUploading, setIsUploading] = useState(false)
	const [isConverting, setIsConverting] = useState(false)
	const { level: sourceLevel, status: sourceLevelStatus } = useBookLevel(book)

	const [chosenLevel, setChosenLevel] = useState<LanguageLevel>(DEFAULT_LANGUAGE_LEVEL)
	// The book's own level can't be a target: if it was chosen (e.g. the default
	// A1 for an A1 book), the first other level is selected instead
	const disabledLevel = isLanguageLevel(sourceLevel) ? sourceLevel : undefined
	const selectedLevel =
		chosenLevel === disabledLevel
			? (LANGUAGE_LEVEL_RADIO_OPTIONS.find(({ value }) => value !== disabledLevel)?.value ??
				chosenLevel)
			: chosenLevel
	const [targetLanguage, setTargetLanguage] = useState('en')

	const handleConversion = async () => {
		if (!book || !targetLanguage) return

		setIsConverting(true)
		try {
			const gradedVersion = await requestGradedVersionApi(book.id, {
				level: selectedLevel,
				language: targetLanguage,
			})
			void queryClient.invalidateQueries({ queryKey: authQueryKeys.account })
			void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })
			void queryClient.invalidateQueries({ queryKey: bookQueryKeys.detail(book.id) })
			onNext(book.id, gradedVersion.id)
		} catch (error) {
			if (
				isAxiosError<{ code?: string } | undefined>(error) &&
				error.response?.data?.code === 'conversion_limit_reached'
			) {
				void queryClient.invalidateQueries({ queryKey: authQueryKeys.account })
				openPropslessModal('outOfCredits')
			} else {
				toast.error(getApiErrorMessages(error).join(' '))
			}
		} finally {
			setIsConverting(false)
		}
	}

	const handleConvertClick = () => runGuarded(requireConversionAllowance, handleConversion)

	const uploadFile = async (file: File) => {
		const isEpub = file.type === 'application/epub+zip' || file.name.toLowerCase().endsWith('.epub')
		if (!isEpub) {
			toast.error(`${file.name} is not an EPUB file.`)
			return
		}
		if (file.size > MAX_FILE_SIZE) {
			toast.error(`${file.name} is larger than 10 MB.`)
			return
		}

		setIsUploading(true)
		try {
			const book = await uploadBookApi(file)
			setUploadedBook(book)
			void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })
			toast.success({
				title: 'Upload complete',
				description: `${book.title} was added to My Books.`,
			})
		} catch (error) {
			toast.error(getApiErrorMessages(error).join(' '))
		} finally {
			setIsUploading(false)
		}
	}

	const handleFileSelect = (file: File) =>
		runGuarded(compose(requireAuth, requireVerifiedEmail), () => uploadFile(file))

	const handleRemoveUploaded = async () => {
		if (!uploadedBook) return
		const bookId = uploadedBook.id
		setUploadedBook(null)
		try {
			await deleteBookApi(bookId)
			void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })
		} catch {
			// The book stays in My Books and can be deleted there manually
		}
	}

	return (
		<div className="z-10 flex flex-col items-center w-full max-w-3xl">
			<div className="flex flex-col w-full">
				<div className="bg-card shadow-panel mb-8 card-border rounded-3xl">
					<div className="flex items-center gap-4 bg-subtle/50 p-4 sm:p-6 border-line border-b rounded-t-3xl">
						<MulticolorIcon icon={<MagicIcon />} />
						<div>
							<Title titleType="h5">Book Transformer</Title>
							<p className="font-medium text-ink-muted text-sm">
								Upload a book and convert it to your target language level
							</p>
						</div>
					</div>
					<div className="p-4 sm:p-6">
						{!isUploading && book && (
							<div className="flex flex-wrap justify-center items-center gap-2 mb-5">
								<Title titleType="h4" classNames="!mb-0">
									Source level
								</Title>
								<span className="bg-solid px-3 py-1 rounded-full font-extrabold text-on-solid text-sm">
									{getSourceLevelText(sourceLevelStatus, sourceLevel)}
								</span>
							</div>
						)}
						<Dragger
							accept=".epub"
							disabled={isUploading || !!book}
							onFileSelect={handleFileSelect}
							hasUploadedFiles={!!book}
							classNames={book ? 'mb-8 sm:mb-12' : ''}
						>
							{isUploading ? (
								<Loader text="Uploading your book. Please wait" loaderFinishColor="var(--accent)" />
							) : book ? (
								<div className="relative flex flex-col justify-center items-center bg-subtle p-4 rounded-xl">
									<span className="relative mb-4">
										<MulticolorIcon
											icon={<BooksFinishedIcon />}
											iconColor="var(--palette-sunset-glow)"
											iconSize="large"
										/>
										<span className="-bottom-3 left-1/2 absolute flex flex-none justify-center items-center bg-solid rounded-full size-5 -translate-x-1/2">
											<TickIcon classNames="size-3" color="white" />
										</span>
									</span>
									<span className="px-8 font-medium text-ink-muted text-sm text-center break-words">
										{book.title}
									</span>
									{uploadedBook && (
										<Button
											buttonType="transparent"
											buttonIcon={<DeleteIcon color="var(--ink-muted)" />}
											onClick={() => void handleRemoveUploaded()}
											buttonSize="small"
											classNames="absolute top-[8px] right-[8px]"
											aria-label="Remove the uploaded book"
										/>
									)}
								</div>
							) : (
								<div className="flex flex-col items-center text-center">
									<MulticolorIcon
										icon={<BooksFinishedIcon />}
										backgroundColor="bg-subtle"
										iconColor="var(--accent)"
										iconSize="large"
										classNames="mb-4"
									/>
									<Title titleType="h5">Drag & drop your book here</Title>
									<span className="mb-4 font-medium text-ink-muted text-sm">
										or click to browse local files
									</span>
									<span className="inline-flex flex-wrap justify-center items-center gap-1 font-medium text-ink-muted text-sm">
										Support for <Label labelType="file">EPUB</Label> files up to 10MB
									</span>
								</div>
							)}
						</Dragger>
						{book && (
							<div className="flex flex-col items-center">
								<div className="relative flex sm:flex-row flex-col justify-between sm:items-center gap-4 sm:gap-8 mb-7 p-4 border border-line rounded-2xl w-full">
									<div className="flex flex-col w-full">
										<div className="flex items-center gap-2 mb-1 w-full text-ink-muted">
											<LanguageIcon classNames="size-5" />
											<span className="font-semibold">Source Language</span>
										</div>
										<div className="flex flex-wrap items-center gap-x-1 min-h-10">
											<span className="font-semibold">
												{getLanguageName(book.language, [book.language])}
											</span>
											<span className="text-ink-muted text-sm">(Detected automatically)</span>
										</div>
									</div>
									<span className="hidden sm:block top-1/2 left-1/2 absolute bg-line w-[1px] h-full -translate-x-1/2 -translate-y-1/2" />
									<LanguageSelect
										availableLanguages={getConvertibleLanguageCodes()}
										selectedLanguage={targetLanguage}
										onChange={setTargetLanguage}
										placeholder=""
										label="Target Language"
										labelIcon={<LanguageIcon classNames="size-5" />}
										allowClear={false}
									/>
								</div>
								<LevelRadioOptions
									selectedLevel={selectedLevel}
									value={selectedLevel}
									onChange={setChosenLevel}
									disabledOption={disabledLevel}
									label="Target Proficiency Level (CEFR)"
									labelIcon={<LevelIcon classNames="size-5" />}
								/>
								<Button
									buttonType="primary"
									onClick={handleConvertClick}
									isDisabled={isUploading || isConverting || !targetLanguage}
									isLoading={isConverting}
								>
									Convert book
								</Button>
							</div>
						)}
					</div>
				</div>
				{user && <ConversionsLeftNote classNames="mx-auto" />}
			</div>
		</div>
	)
}

export default UploadBookForm
