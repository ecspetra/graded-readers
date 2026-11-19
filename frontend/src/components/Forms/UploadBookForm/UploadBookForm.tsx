import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import React, { useState } from 'react'
import { getApiErrorMessages } from '../../../api/auth'
import { deleteBookApi, requestGradedVersionApi, uploadBookApi } from '../../../api/books'
import { useToastApi } from '../../../api/toast-api'
import {
	getLevelLabel,
	LANGUAGE_LEVEL,
	type LANGUAGE_LEVEL_KEY,
	LANGUAGE_LEVEL_RADIO_OPTIONS,
} from '../../../config/languageLevelFilters'
import { compose, requireAuth, requireConversionsLeft, requireVerifiedEmail } from '../../../config/modalGuards'
import { getConvertibleLanguageCodes, getLanguageName } from '../../../handlers/languageHandlers'
import { ACCOUNT_QUERY_KEY, useAuth } from '../../../hooks/useAuth'
import { useBookLevel } from '../../../hooks/useBookLevel'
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

type UploadBookFormProps = {
	// Книга, уже загруженная раньше: шаг загрузки пропускается (конвертация со страницы книги)
	existingBook?: ApiBookDetail | null
	onNext: (bookId: string, gradedVersionId: string) => void
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // MAX_EPUB_SIZE на бэкенде

const requireConversionAllowance = compose(requireAuth, requireVerifiedEmail, requireConversionsLeft)

const UploadBookForm: React.FC<UploadBookFormProps> = ({ existingBook = null, onNext }) => {
	const { toast } = useToastApi()
	const queryClient = useQueryClient()
	const runGuarded = useGuardedAction()
	const openModal = useModalStore((s) => s.openModal)
	const { user } = useAuth()

	const [uploadedBook, setUploadedBook] = useState<ApiBookDetail | null>(null)
	const book = existingBook ?? uploadedBook
	const [isUploading, setIsUploading] = useState(false)
	const [isConverting, setIsConverting] = useState(false)
	const { level: sourceLevel, isDetecting: isDetectingLevel } = useBookLevel(book)

	const [selectedLevel, setSelectedLevel] = useState<LANGUAGE_LEVEL_KEY>(
		LANGUAGE_LEVEL_RADIO_OPTIONS[0].value,
	)
	const [targetLanguage, setTargetLanguage] = useState('en')

	const handleConversion = async () => {
		if (!book || !targetLanguage) return

		setIsConverting(true)
		try {
			const gradedVersion = await requestGradedVersionApi(book.id, {
				level: selectedLevel,
				language: targetLanguage,
			})
			queryClient.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY })
			queryClient.invalidateQueries({ queryKey: ['books'] })
			queryClient.invalidateQueries({ queryKey: ['book', book.id] })
			onNext(book.id, gradedVersion.id)
		} catch (error) {
			// Лимит мог закончиться в другой вкладке: показываем ту же модалку, что и guard
			if (
				isAxiosError<{ code?: string }>(error) &&
				error.response?.data?.code === 'conversion_limit_reached'
			) {
				queryClient.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY })
				openModal('outOfCredits')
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
			queryClient.invalidateQueries({ queryKey: ['books'] })
			toast.success({ title: 'Upload complete', description: `${book.title} was added to My Books.` })
		} catch (error) {
			toast.error(getApiErrorMessages(error).join(' '))
		} finally {
			setIsUploading(false)
		}
	}

	// Загрузка — тоже действие аккаунта: гость сначала входит
	const handleFileSelect = (file: File) =>
		runGuarded(compose(requireAuth, requireVerifiedEmail), () => uploadFile(file))

	// Убрать загруженную книгу: она ещё не сконвертирована, поэтому удаляем её с сервера
	const handleRemoveUploaded = async () => {
		if (!uploadedBook) return
		const bookId = uploadedBook.id
		setUploadedBook(null)
		try {
			await deleteBookApi(bookId)
			queryClient.invalidateQueries({ queryKey: ['books'] })
		} catch {
			// Книга останется в My Books, оттуда её можно удалить вручную
		}
	}

	return (
		<div className="z-10 flex flex-col items-center w-full max-w-3xl">
			<div className="flex flex-col w-full">
				<div className="bg-card shadow-panel mb-8 card-border rounded-3xl">
					<div className="flex justify-start items-center gap-4 bg-subtle/50 p-4 sm:p-6 border-line border-b rounded-t-3xl">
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
									Target level
								</Title>
								<span className="bg-solid px-3 py-1 rounded-full font-extrabold text-on-solid text-sm">
									{LANGUAGE_LEVEL[selectedLevel]} {selectedLevel}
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
											onClick={handleRemoveUploaded}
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
							<div className="flex flex-col justify-start items-center">
								<div className="relative flex sm:flex-row flex-col justify-between sm:items-center gap-4 sm:gap-8 mb-7 p-4 border border-line rounded-2xl w-full">
									<div className="flex flex-col w-full">
										<div className="flex justify-start items-center gap-2 mb-1 w-full text-ink-muted">
											<LanguageIcon classNames="size-5" />
											<span className="font-semibold">Source Language</span>
										</div>
										<div className="flex flex-wrap justify-start items-center gap-x-1 min-h-10">
											<span className="font-semibold">
												{getLanguageName(book.language, [book.language])}
											</span>
											<span className="text-ink-muted text-sm">(Detected automatically)</span>
										</div>
										<div className="flex justify-start items-center gap-2 mt-3 mb-1 w-full text-ink-muted">
											<LevelIcon classNames="size-5" />
											<span className="font-semibold">Source Level</span>
										</div>
										<div className="flex flex-wrap justify-start items-center gap-x-1 min-h-10">
											{isDetectingLevel ? (
												<span className="font-medium text-ink-muted">Detecting…</span>
											) : sourceLevel ? (
												<>
													<span className="font-semibold">{getLevelLabel(sourceLevel)}</span>
													<span className="text-ink-muted text-sm">(Detected automatically)</span>
												</>
											) : (
												<span className="font-medium text-ink-muted">Could not be detected</span>
											)}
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
									onChange={setSelectedLevel}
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
