import * as Popover from '@radix-ui/react-popover'
import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useThemeContext } from '../../../context/ThemeContext'
import { useReaderStore, type Word } from '../../../store/useReaderStore'
import Button from '../Button/Button'
import CloseIcon from '../SVGElements/CloseIcon'
import EmptyVocabularyImage from '../SVGElements/EmptyVocabularyListImage'
import VocabularyIcon from '../SVGElements/VocabularyIcon'

interface VocabularyBlockProps {
	newWords: Word[]
}

const VocabularyBlock: React.FC<VocabularyBlockProps> = ({ newWords }) => {
	const { isLightTheme } = useThemeContext()
	const { bookId } = useParams<{ bookId: string }>()
	const { removeWord, isVocabularyOpen, openVocabulary, closeVocabulary } = useReaderStore()

	const blockRef = useRef<HTMLDivElement | null>(null)
	const listRef = useRef<HTMLDivElement | null>(null)
	const [isScrollEnd, setIsScrollEnd] = useState(false)
	const [isBadgeBumping, setIsBadgeBumping] = useState(false)
	const prevWordsCountRef = useRef(newWords.length)

	useEffect(() => {
		if (newWords.length > prevWordsCountRef.current) {
			setIsBadgeBumping(true)
			const timeout = setTimeout(() => setIsBadgeBumping(false), 400)
			prevWordsCountRef.current = newWords.length
			return () => clearTimeout(timeout)
		}
		prevWordsCountRef.current = newWords.length
	}, [newWords.length])

	useEffect(() => {
		if (!listRef.current) return
		const el = listRef.current
		const onScroll = () => {
			setIsScrollEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 5)
		}
		el.addEventListener('scroll', onScroll)
		onScroll()
		return () => el.removeEventListener('scroll', onScroll)
	}, [newWords, isVocabularyOpen])

	return (
		<Popover.Root
			open={isVocabularyOpen}
			onOpenChange={(open) => (open ? openVocabulary() : closeVocabulary())}
		>
			<Popover.Trigger asChild>
				<Button buttonType="neutral" buttonIcon={<VocabularyIcon />}>
					Vocabulary{' '}
					<span
						className={`flex justify-center items-center bg-gradient-to-t from-blush_pink to-royal_lilac px-1 rounded-full min-w-[24px] h-[24px] text-sm text-clear_white font-extrabold ${
							isBadgeBumping ? 'animate-badge-bump' : ''
						}`}
					>
						{newWords.length}
					</span>
				</Button>
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Content
					ref={blockRef}
					side="top"
					align="end"
					sideOffset={10}
					onInteractOutside={(e) => e.preventDefault()}
					className={`z-20 w-80 rounded-2xl card-shadow card-border overflow-hidden
						${isLightTheme ? 'bg-white' : 'bg-slate_black'}
						data-[state=open]:animate-fadeIn`}
				>
					{/* Header */}
					<div
						className={`flex justify-between items-center px-4 py-3 border-b ${isLightTheme ? 'border-mist_gray' : 'border-iron_gray'}`}
					>
						<span className="flex items-center gap-2 font-bold text-sm">
							<VocabularyIcon classNames="size-4" />
							Vocabulary ({newWords.length})
						</span>
						<button
							onClick={closeVocabulary}
							className="flex justify-center items-center hover:bg-[rgba(var(--color-slate-blue),0.08)] rounded-lg size-7 transition-colors"
						>
							<CloseIcon color="rgb(var(--color-slate-blue))" classNames="size-4" />
						</button>
					</div>

					{/* Content */}
					<div className="relative">
						{newWords.length ? (
							<div
								ref={listRef}
								className={`flex flex-col divide-y max-h-72 overflow-y-auto ${isLightTheme ? 'divide-pale_gray' : 'divide-iron_gray'}`}
							>
								{newWords.map((word, index) => (
									<div
										key={index}
										className="group relative flex items-start gap-2 hover:bg-[rgba(var(--color-royal-lilac),0.04)] px-4 py-2.5 transition-colors"
									>
										<span className="block flex-none self-stretch bg-gradient-to-b from-blush_pink to-royal_lilac mt-0.5 rounded-full w-1" />
										<div className="flex-1 min-w-0">
											<span className="block font-bold text-sm truncate">{word.word}</span>
											{word.sentence && (
												<span className="block text-text_secondary_color text-xs line-clamp-1">
													{word.sentence}
												</span>
											)}
										</div>
										<button
											onClick={() => removeWord(bookId!, word.word)}
											className="flex flex-none justify-center items-center hover:bg-[rgba(var(--color-slate-blue),0.08)] opacity-0 group-hover:opacity-100 rounded-lg size-6 transition-opacity"
										>
											<CloseIcon color="rgb(var(--color-slate-blue))" classNames="size-3.5" />
										</button>
									</div>
								))}
							</div>
						) : (
							<div className="flex items-center gap-3 px-4 py-5">
								<EmptyVocabularyImage />
								<span className="text-text_secondary_color text-sm leading-snug">
									Tap on words while reading to save them here.
								</span>
							</div>
						)}

						{/* Fade mask when scrollable */}
						{newWords.length > 0 && !isScrollEnd && (
							<div
								className={`absolute bottom-0 left-0 w-full h-8 pointer-events-none bg-gradient-to-t to-transparent ${isLightTheme ? 'from-white' : 'from-slate_black'}`}
							/>
						)}
					</div>
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default VocabularyBlock
