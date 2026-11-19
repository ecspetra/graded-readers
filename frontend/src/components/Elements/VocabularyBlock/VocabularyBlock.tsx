import * as Popover from '@radix-ui/react-popover'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useReaderStore } from '../../../store/useReaderStore'
import { useBookVocabulary } from '../../Vocabulary/hooks/useBookVocabulary'
import { useVocabularyMutations } from '../../Vocabulary/hooks/useVocabularyMutations'
import Button from '../Button/Button'
import CloseIcon from '../SVGElements/CloseIcon'
import EmptyVocabularyImage from '../SVGElements/EmptyVocabularyListImage'
import VocabularyIcon from '../SVGElements/VocabularyIcon'
import { useShallow } from 'zustand/react/shallow'

const VocabularyBlock = () => {
	const { bookId } = useParams<{ bookId: string }>()
	const { isVocabularyOpen, openVocabulary, closeVocabulary } = useReaderStore(
		useShallow((s) => ({
			isVocabularyOpen: s.isVocabularyOpen,
			openVocabulary: s.openVocabulary,
			closeVocabulary: s.closeVocabulary,
		})),
	)
	const { words: newWords, isLoading } = useBookVocabulary(bookId)
	const { removeWord } = useVocabularyMutations()

	const blockRef = useRef<HTMLDivElement | null>(null)
	const listRef = useRef<HTMLDivElement | null>(null)
	const [isScrollEnd, setIsScrollEnd] = useState(false)
	const [isBadgeBumping, setIsBadgeBumping] = useState(false)
	const prevWordsCountRef = useRef<number | null>(null)

	useEffect(() => {
		if (isLoading) return
		if (prevWordsCountRef.current !== null && newWords.length > prevWordsCountRef.current) {
			setIsBadgeBumping(true)
			const timeout = setTimeout(() => setIsBadgeBumping(false), 400)
			prevWordsCountRef.current = newWords.length
			return () => clearTimeout(timeout)
		}
		prevWordsCountRef.current = newWords.length
	}, [newWords.length, isLoading])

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
						className={`flex justify-center items-center bg-gradient-to-t from-blush-pink to-accent px-1 rounded-full min-w-[24px] h-[24px] text-sm text-on-solid font-extrabold ${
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
						bg-card
						data-[state=open]:animate-fadeIn`}
				>
					{/* Header */}
					<div className={`flex justify-between items-center px-4 py-3 border-b border-line`}>
						<span className="flex items-center gap-2 font-bold text-sm">
							<VocabularyIcon classNames="size-4" />
							Vocabulary ({newWords.length})
						</span>
						<button
							onClick={closeVocabulary}
							className="flex justify-center items-center hover:bg-slate-blue/8 rounded-lg size-7 transition-colors"
						>
							<CloseIcon color="var(--ink-muted)" classNames="size-4" />
						</button>
					</div>

					{/* Content */}
					<div className="relative">
						{newWords.length ? (
							<div
								ref={listRef}
								className={`flex flex-col divide-y max-h-72 overflow-y-auto divide-line-strong`}
							>
								{newWords.map((word) => (
									<div
										key={word.id}
										className="group relative flex items-start gap-2 hover:bg-accent/4 px-4 py-2.5 transition-colors"
									>
										<span className="block flex-none self-stretch bg-gradient-to-b from-blush-pink to-accent mt-0.5 rounded-full w-1" />
										<div className="flex-1 min-w-0">
											<span className="block font-bold text-sm truncate">{word.word}</span>
											{word.sentence && (
												<span className="block text-ink-muted text-xs line-clamp-1">
													{word.sentence}
												</span>
											)}
										</div>
										<button
											onClick={() => removeWord(word.id)}
											aria-label={`Remove “${word.word}” from vocabulary`}
											className="flex flex-none justify-center items-center hover:bg-slate-blue/8 opacity-0 group-hover:opacity-100 rounded-lg size-6 transition-opacity"
										>
											<CloseIcon color="var(--ink-muted)" classNames="size-3.5" />
										</button>
									</div>
								))}
							</div>
						) : (
							<div className="flex items-center gap-3 px-4 py-5">
								<EmptyVocabularyImage />
								<span className="text-ink-muted text-sm leading-snug">
									Tap on words while reading to save them here.
								</span>
							</div>
						)}

						{/* Fade mask when scrollable */}
						{newWords.length > 0 && !isScrollEnd && (
							<div
								className={`absolute bottom-0 left-0 w-full h-8 pointer-events-none bg-gradient-to-t to-transparent from-card`}
							/>
						)}
					</div>
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default VocabularyBlock
