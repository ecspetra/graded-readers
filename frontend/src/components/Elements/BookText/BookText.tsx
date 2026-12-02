import * as Popover from '@radix-ui/react-popover'
import { type MouseEvent, useMemo, useRef, useState } from 'react'
import { capitalize } from '../../../utils/string'
import { useBookVocabulary } from '../../Vocabulary/hooks/useBookVocabulary'
import { useVocabularyMutations } from '../../Vocabulary/hooks/useVocabularyMutations'
import Button from '../Button/Button'
import DeleteIcon from '../SVGElements/DeleteIcon'
import PlusIcon from '../SVGElements/PlusIcon'
import { normalizeWord, parseBookHtml, toWordKey } from './bookTextParser'

interface BookTextProps {
	bookId: string
	content: string
	fontSize?: number
	lineHeight?: number
}

interface SelectedWord {
	word: string
	sentence: string
}

const BookText = ({ bookId, content, fontSize = 18, lineHeight = 1.8 }: BookTextProps) => {
	const { words } = useBookVocabulary(bookId)
	const { addWord, removeWord } = useVocabularyMutations()
	const anchorRef = useRef<HTMLElement | null>(null)
	const [selected, setSelected] = useState<SelectedWord | null>(null)

	const savedWordIds = useMemo(
		() => new Map(words.map((item) => [item.word.toLowerCase(), item.id])),
		[words],
	)
	const savedWordKeys = useMemo(() => new Set(savedWordIds.keys()), [savedWordIds])
	const parsedContent = useMemo(
		() => parseBookHtml(content, savedWordKeys),
		[content, savedWordKeys],
	)

	const handleClick = (event: MouseEvent<HTMLDivElement>) => {
		const target = (event.target as HTMLElement).closest<HTMLElement>('[data-word]')
		const word = target?.dataset.word
		if (!target || !word) return
		anchorRef.current = target
		setSelected({ word: normalizeWord(word), sentence: target.dataset.sentence ?? '' })
	}

	const savedWordId = selected ? savedWordIds.get(toWordKey(selected.word)) : undefined

	const handleToggleWord = () => {
		if (!selected) return
		if (savedWordId) removeWord(savedWordId)
		else addWord({ bookId, word: selected.word, sentence: selected.sentence })
		setSelected(null)
	}

	return (
		<Popover.Root
			open={Boolean(selected)}
			onOpenChange={(open) => {
				if (!open) setSelected(null)
			}}
		>
			<Popover.Anchor virtualRef={anchorRef} />
			<div
				className="mb-8 break-words prose-book"
				style={{ fontSize, lineHeight }}
				onClick={handleClick}
			>
				{parsedContent}
			</div>
			<Popover.Portal>
				<Popover.Content
					side="top"
					sideOffset={6}
					collisionPadding={8}
					className="z-30 bg-card shadow-card p-3 rounded-lg max-w-[calc(100vw-1rem)] data-[state=open]:animate-fade-in"
				>
					{selected && (
						<>
							<span className="block mb-1 font-semibold text-lg break-words">
								{capitalize(selected.word)}
							</span>
							<Button
								variant="text"
								onClick={handleToggleWord}
								icon={
									savedWordId ? <DeleteIcon className="size-4" /> : <PlusIcon className="size-4" />
								}
								className={savedWordId ? 'text-danger hover:text-danger' : undefined}
							>
								{savedWordId ? 'Remove from Vocabulary' : 'Add to Vocabulary'}
							</Button>
						</>
					)}
					<Popover.Arrow className="fill-card" />
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default BookText
