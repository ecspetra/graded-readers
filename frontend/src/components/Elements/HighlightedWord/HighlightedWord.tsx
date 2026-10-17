import React from 'react'
import { useParams } from 'react-router-dom'
import { useReaderStore } from '../../../store/useReaderStore'
import Button from '../Button/Button'
import CustomPopover from '../CustomPopover/CustomPopover'
import DeleteIcon from '../SVGElements/DeleteIcon'
import PlusIcon from '../SVGElements/PlusIcon'

interface HighlightedWordProps {
	word: string
	sentence?: string
}

const HighlightedWord: React.FC<HighlightedWordProps> = ({ word, sentence = '' }) => {
	const { addWord, removeWord, userId, progressMap } = useReaderStore()
	const { bookId } = useParams<{ bookId: string }>()

	const cleanedWord = word.replace(/[^\p{L}\p{M}\p{N}'-]+/gu, '')
	const wordsForBook = userId && bookId ? progressMap[bookId]?.newWords || [] : []
	const capitalizedClean = cleanedWord.charAt(0).toUpperCase() + cleanedWord.slice(1)

	const isAddedToVocabulary = wordsForBook.some((e) => {
		const w = typeof e === 'string' ? e : (e as { word: string }).word
		return w === capitalizedClean
	})

	const handleAddToVocabulary = () => {
		if (cleanedWord && bookId) addWord(bookId, cleanedWord, sentence)
	}

	const handleRemoveFromVocabulary = () => {
		if (bookId) removeWord(bookId, capitalizedClean)
	}

	return (
		<CustomPopover
			content={
				<>
					<span className="block mb-1 font-semibold text-lg">{capitalizedClean}</span>
					{isAddedToVocabulary ? (
						<Button
							buttonType="text"
							onClick={handleRemoveFromVocabulary}
							buttonIcon={<DeleteIcon classNames="size-4" />}
							classNames="font-semibold !text-blush_pink hover:!text-blush_pink"
						>
							Remove from Vocabulary
						</Button>
					) : (
						<Button
							buttonType="text"
							onClick={handleAddToVocabulary}
							buttonIcon={<PlusIcon classNames="size-4" />}
							classNames="font-semibold"
						>
							Add to Vocabulary
						</Button>
					)}
				</>
			}
			trigger={
				<span
					className={`hover:bg-[rgba(var(--color-royal-lilac),0.2)] font-medium cursor-pointer ${
						isAddedToVocabulary
							? 'underline decoration-royal_lilac decoration-2 underline-offset-4'
							: ''
					}`}
				>
					{word}
				</span>
			}
		/>
	)
}

export default HighlightedWord
