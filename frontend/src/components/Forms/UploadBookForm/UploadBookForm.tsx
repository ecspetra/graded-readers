import { isAxiosError } from 'axios'
import React, { useState } from 'react'
import { requestGradedVersionApi, uploadBookApi } from '../../../api/books'
import { useToastApi } from '../../../api/toast-api'
// import uploadBookIcon from '../../../assets/upload-book-icon.svg'
import {
	LANGUAGE_LEVEL,
	type LANGUAGE_LEVEL_KEY,
	LANGUAGE_LEVEL_RADIO_OPTIONS,
} from '../../../config/languageLevelFilters'
import {
	compose,
	requireAuth,
	requireCreditsForConversion,
	requireVerifiedEmail,
} from '../../../config/modalGuards'
import { getConvertibleLanguageCodes, getLanguageName } from '../../../handlers/languageHandlers'
import { useGuardedAction } from '../../../hooks/useGuardedAction'
import Button from '../../Elements/Button/Button'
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
	onNext: (bookId: number, gradedVersionId: number) => void
}

const requireConversionAllowance = compose(
	requireAuth,
	requireVerifiedEmail,
	requireCreditsForConversion,
)

const UploadBookForm: React.FC<UploadBookFormProps> = ({ onNext = () => {} }) => {
	const { toast } = useToastApi()
	const runGuarded = useGuardedAction()
	const [file, setFile] = useState<File | null>(null)
	const [bookId, setBookId] = useState<number | null>(null)
	const [sourceLanguage, setSourceLanguage] = useState<string | null>(null)
	const [isUploading, setIsUploading] = useState(false)
	const [isConverting, setIsConverting] = useState(false)

	const hasUploadedFiles = !!file

	const [selectedLevel, setSelectedLevel] = useState<LANGUAGE_LEVEL_KEY>('A1')
	const [targetLanguage, setTargetLanguage] = useState('en')

	const onChangeSelectedLevel = (level: LANGUAGE_LEVEL_KEY) => {
		setSelectedLevel(level)
	}

	const handleConversion = async () => {
		if (!bookId || !targetLanguage) return

		setIsConverting(true)

		try {
			const gradedVersion = await requestGradedVersionApi(bookId, {
				level: selectedLevel,
				language: targetLanguage,
			})
			onNext(bookId, gradedVersion.id)
		} catch {
			toast.error('Failed to request a graded version. Please try again.')
		} finally {
			setIsConverting(false)
		}
	}

	const handleConvertClick = () => runGuarded(requireConversionAllowance, handleConversion)

	const handleFileSelect = async (file: File) => {
		const isEpub = file.type === 'application/epub+zip' || file.name.endsWith('.epub')

		if (!isEpub) {
			toast.error(`${file.name} is not an EPUB file.`)
			return
		}

		setIsUploading(true)

		try {
			const uploadedBook = await uploadBookApi(file)

			setBookId(uploadedBook.id)
			setSourceLanguage(uploadedBook.language)
			setFile(file)

			toast.success({
				title: 'Upload complete',
				description: `${file.name} uploaded successfully.`,
			})
		} catch (error) {
			const apiMessage = isAxiosError<{ message?: string }>(error)
				? error.response?.data?.message
				: undefined
			toast.error(apiMessage || `Failed to upload ${file.name}. Please try again.`)
		} finally {
			setIsUploading(false)
		}
	}

	return (
		<div className="z-10 flex flex-col items-center w-full w-full max-w-3xl">
			<div className="flex flex-col w-full">
				<div className="bg-white shadow-[0px_14px_30px_rgba(var(--color-slate-blue),0.1)] mb-14 card-border rounded-3xl">
					<div className="flex justify-start items-center gap-4 bg-[rgba(var(--color-light-gray),0.5)] p-6 border-mist_gray border-b rounded-t-3xl">
						<MulticolorIcon icon={<MagicIcon />} />
						<div>
							<Title titleType="h5">Book Transformer</Title>
							<p className="font-medium text-text_secondary_color text-sm">
								Upload a book and convert it to your target language level
							</p>
						</div>
					</div>
					<div className="p-6">
						{!isUploading && file && (
							<div className="flex justify-center items-center mb-5">
								<Title titleType="h4" classNames="!mb-0 mr-2">
									Your current book level is{' '}
								</Title>
								<span className="bg-dark_navy mt-[3px] px-3 py-1 rounded-full font-extrabold text-clear_white text-sm">
									{LANGUAGE_LEVEL[selectedLevel]} {selectedLevel}
								</span>
							</div>
						)}
						<Dragger
							accept=".epub"
							disabled={isUploading || !!file}
							onFileSelect={handleFileSelect}
							hasUploadedFiles={hasUploadedFiles}
							classNames={bookId ? 'mb-12' : ''}
						>
							{isUploading ? (
								<Loader
									text="Uploading your book. Please wait"
									loaderFinishColor="rgba(var(--color-royal-lilac), 1)"
								/>
							) : file ? (
								<div className="relative flex flex-col justify-center items-center bg-light_gray p-4 rounded-xl">
									<span className="relative mb-4">
										<MulticolorIcon
											icon={<BooksFinishedIcon />}
											iconColor="rgb(var(--color-sunset-glow))"
											iconSize="large"
										/>
										<span className="-bottom-3 left-1/2 absolute flex flex-none justify-center items-center bg-dark_navy rounded-full size-5 -translate-x-1/2">
											<TickIcon classNames="size-3" color="white" />
										</span>
									</span>
									<span className="font-medium text-text_secondary_color text-sm">{file.name}</span>
									<Button
										buttonType="transparent"
										buttonIcon={<DeleteIcon color="rgb(var(--color-slate-blue))" />}
										onClick={() => {
											setFile(null)
											setBookId(null)
											setSourceLanguage(null)
										}}
										buttonSize="small"
										classNames="absolute top-[8px] right-[8px]"
									/>
								</div>
							) : (
								<div className="flex flex-col items-center">
									<MulticolorIcon
										icon={<BooksFinishedIcon />}
										backgroundColor="bg-light_gray"
										iconColor="rgb(var(--color-royal-lilac))"
										iconSize="large"
										classNames="mb-4"
									/>
									<Title titleType="h5">Drag & drop your book here</Title>
									<span className="mb-4 font-medium text-text_secondary_color text-sm">
										or click to browse local files
									</span>
									<span className="inline-flex justify-center items-center gap-1 font-medium text-text_secondary_color text-xs text-sm">
										Support for <Label labelType="file">EPUB</Label> files up to 10MB
									</span>
								</div>
							)}
						</Dragger>
						{bookId && (
							<div>
								<div className="flex flex-col justify-start items-center">
									{/* <div className="flex justify-between items-center gap-4 mb-7 w-full">
										<div className="flex flex-col p-4 border border-mist_gray rounded-2xl w-full">
											<div className="flex justify-start items-center gap-2 mb-1 w-full text-text_secondary_color">
												<LanguageIcon classNames="size-5" />
												<span className="font-semibold">Source Language</span>
											</div>
											<div className="flex justify-start items-center h-10">
												<span className="font-semibold">
													{sourceLanguage && getLanguageName(sourceLanguage, [sourceLanguage])}
												</span>
												<span className="ml-1 text-text_secondary_color text-sm">
													(Detected automatically)
												</span>
											</div>
										</div>
										<LanguageSelect
											availableLanguages={getConvertibleLanguageCodes()}
											selectedLanguage={targetLanguage}
											onChange={setTargetLanguage}
											placeholder=""
											label="Target Language"
											labelIcon={<LanguageIcon classNames="size-5" />}
											allowClear={false}
											classNames="p-4 border border-mist_gray rounded-2xl"
										/>
									</div> */}
									<div className="relative flex justify-between items-center gap-8 mb-7 p-4 border border-mist_gray rounded-2xl w-full">
										<div className="flex flex-col w-full">
											<div className="flex justify-start items-center gap-2 mb-1 w-full text-text_secondary_color">
												<LanguageIcon classNames="size-5" />
												<span className="font-semibold">Source Language</span>
											</div>
											<div className="flex justify-start items-center h-10">
												<span className="font-semibold">
													{sourceLanguage && getLanguageName(sourceLanguage, [sourceLanguage])}
												</span>
												<span className="ml-1 text-text_secondary_color text-sm">
													(Detected automatically)
												</span>
											</div>
										</div>
										<span className="top-1/2 left-1/2 absolute bg-mist_gray w-[1px] h-full -translate-x-1/2 -translate-y-1/2" />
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
										defaultValue={LANGUAGE_LEVEL_RADIO_OPTIONS[0].value}
										value={selectedLevel}
										disabledOption={LANGUAGE_LEVEL_RADIO_OPTIONS[3].value}
										onChange={onChangeSelectedLevel}
										label="Target Proficiency Level (CEFR)"
										labelIcon={<LevelIcon classNames="size-5" />}
									/>
									<Button
										buttonType="primary"
										onClick={handleConvertClick}
										isDisabled={!file || isUploading || isConverting || !targetLanguage}
									>
										{isConverting ? 'Converting...' : 'Convert book'}
									</Button>
								</div>
							</div>
						)}
					</div>
				</div>
				{/* {isProSubscribed && creditsLeft === 0 && (
					<FormMessage
						message={
							<>
								You have {creditsLeft} book{creditsLeft !== 1 ? 's' : ''} left to convert.&nbsp;
								{creditsLeft === 0 && (
									<>
										<Button
											buttonType="text"
											buttonSize="small"
											onClick={() => navigate(ROUTES.BUY_CREDITS)}
										>
											Buy Credits
										</Button>{' '}
										to convert more books
									</>
								)}
							</>
						}
						type="info"
						classNames="mx-auto"
					/>
				)} */}
			</div>
		</div>
	)
}

export default UploadBookForm
