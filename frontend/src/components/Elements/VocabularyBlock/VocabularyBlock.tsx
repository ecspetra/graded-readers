import * as Popover from '@radix-ui/react-popover'
import { useEffect, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { cn } from '../../../lib/cn'
import { useReaderStore } from '../../../store/useReaderStore'
import { useBookVocabulary } from '../../Vocabulary/hooks/useBookVocabulary'
import { useVocabularyMutations } from '../../Vocabulary/hooks/useVocabularyMutations'
import Button from '../Button/Button'
import CloseIcon from '../SVGElements/CloseIcon'
import EmptyVocabularyImage from '../SVGElements/EmptyVocabularyListImage'
import VocabularyIcon from '../SVGElements/VocabularyIcon'

const BADGE_BUMP_MS = 400

interface VocabularyBlockProps {
	bookId: string
}

const useBadgeBump = (count: number, isReady: boolean) => {
	const [isBumping, setIsBumping] = useState(false)
	const previousCountRef = useRef<number | null>(null)

	useEffect(() => {
		if (!isReady) return
		const previous = previousCountRef.current
		previousCountRef.current = count
		if (previous === null || count <= previous) return
		setIsBumping(true)
		const timeout = setTimeout(() => setIsBumping(false), BADGE_BUMP_MS)
		return () => clearTimeout(timeout)
	}, [count, isReady])

	return isBumping
}

const VocabularyBlock = ({ bookId }: VocabularyBlockProps) => {
	const { isOpen, setIsOpen } = useReaderStore(
		useShallow((state) => ({ isOpen: state.isVocabularyOpen, setIsOpen: state.setVocabularyOpen })),
	)
	const { words, isLoading } = useBookVocabulary(bookId)
	const { removeWord } = useVocabularyMutations()
	const listRef = useRef<HTMLUListElement>(null)
	const [isScrollEnd, setIsScrollEnd] = useState(true)
	const isBadgeBumping = useBadgeBump(words.length, !isLoading)

	const updateScrollEnd = () => {
		const list = listRef.current
		setIsScrollEnd(!list || list.scrollTop + list.clientHeight >= list.scrollHeight - 5)
	}

	useEffect(updateScrollEnd, [words.length, isOpen])

	return (
		<Popover.Root open={isOpen} onOpenChange={setIsOpen}>
			<Popover.Trigger asChild>
				<Button
					variant="neutral"
					icon={<VocabularyIcon />}
					aria-label={`Vocabulary, ${words.length} saved words`}
					className="max-sm:px-4"
				>
					<span className="max-sm:sr-only">Vocabulary</span>
					<span
						className={cn(
							'flex justify-center items-center bg-gradient-to-t from-blush-pink to-accent px-1 rounded-full min-w-6 h-6 font-extrabold text-on-solid text-sm',
							isBadgeBumping && 'animate-badge-bump',
						)}
					>
						{words.length}
					</span>
				</Button>
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Content
					side="top"
					align="end"
					sideOffset={10}
					collisionPadding={8}
					onInteractOutside={(event) => event.preventDefault()}
					className="z-30 bg-card shadow-card border border-line rounded-2xl w-80 max-w-[calc(100vw-1rem)] overflow-hidden data-[state=open]:animate-fade-in"
				>
					<div className="flex justify-between items-center px-4 py-3 border-line border-b">
						<span className="flex items-center gap-2 font-bold text-sm">
							<VocabularyIcon className="size-4" />
							Vocabulary ({words.length})
						</span>
						<Popover.Close asChild>
							<Button
								variant="transparent"
								size="small"
								icon={<CloseIcon color="var(--ink-muted)" className="size-4" />}
								aria-label="Close vocabulary"
								className="size-8"
							/>
						</Popover.Close>
					</div>
					<div className="relative">
						{words.length ? (
							<ul
								ref={listRef}
								onScroll={updateScrollEnd}
								className="flex flex-col max-h-[min(18rem,50dvh)] overflow-y-auto overscroll-contain divide-y divide-line-strong"
							>
								{words.map((word) => (
									<li
										key={word.id}
										className="group relative flex items-center gap-2 hover:bg-accent/5 px-4 py-2.5 transition-colors"
									>
										<span className="flex-none self-stretch bg-gradient-to-b from-blush-pink to-accent rounded-full w-1" />
										<span className="flex-1 min-w-0 font-bold text-sm truncate">{word.word}</span>
										<button
											type="button"
											onClick={() => removeWord(word.id)}
											aria-label={`Remove “${word.word}” from vocabulary`}
											className="flex flex-none justify-center items-center hover:bg-slate-blue/10 opacity-100 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 rounded-lg size-8 transition-opacity"
										>
											<CloseIcon color="var(--ink-muted)" className="size-3.5" />
										</button>
									</li>
								))}
							</ul>
						) : (
							<div className="flex flex-col justify-center items-center gap-3 px-4 py-5">
								<EmptyVocabularyImage />
								<span className="text-ink-muted text-sm text-center leading-snug">
									Tap on words while reading to save them here.
								</span>
							</div>
						)}
						{words.length > 0 && !isScrollEnd && (
							<div className="bottom-0 left-0 absolute bg-gradient-to-t from-card to-transparent w-full h-8 pointer-events-none" />
						)}
					</div>
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default VocabularyBlock
