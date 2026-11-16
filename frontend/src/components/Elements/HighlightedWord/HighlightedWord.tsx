import React from 'react'
import { useParams } from 'react-router-dom'
import { useBookVocabulary } from '../../Vocabulary/hooks/useBookVocabulary'
import { useVocabularyMutations } from '../../Vocabulary/hooks/useVocabularyMutations'
import Button from '../Button/Button'
import CustomPopover from '../CustomPopover/CustomPopover'
import DeleteIcon from '../SVGElements/DeleteIcon'
import PlusIcon from '../SVGElements/PlusIcon'

interface HighlightedWordProps {
	word: string
	sentence?: string
}

const HighlightedWord: React.FC<HighlightedWordProps> = ({ word, sentence = '' }) => {
	const { bookId } = useParams<{ bookId: string }>()
	// Один запрос на книгу: React Query делит его между всеми словами страницы
	const { words } = useBookVocabulary(bookId)
	const { addWord, removeWord } = useVocabularyMutations()

	const cleanedWord = word.replace(/[^\p{L}\p{M}\p{N}'-]+/gu, '')
	const capitalizedClean = cleanedWord.charAt(0).toUpperCase() + cleanedWord.slice(1)

	// Сервер считает «Casa» и «casa» одним словом, здесь так же
	const savedWord = words.find((e) => e.word.toLowerCase() === cleanedWord.toLowerCase())

	const handleAddToVocabulary = () => {
		if (cleanedWord && bookId) addWord({ bookId, word: cleanedWord, sentence })
	}

	const handleRemoveFromVocabulary = () => {
		if (savedWord) removeWord(savedWord.id)
	}

	return (
		<CustomPopover
			content={
				<>
					<span className="block mb-1 font-semibold text-lg">{capitalizedClean}</span>
					{savedWord ? (
						<Button
							buttonType="text"
							onClick={handleRemoveFromVocabulary}
							buttonIcon={<DeleteIcon classNames="size-4" />}
							classNames="font-semibold !text-danger hover:!text-danger"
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
					className={`hover:bg-accent/20 font-medium cursor-pointer ${
						savedWord ? 'underline decoration-accent decoration-2 underline-offset-4' : ''
					}`}
				>
					{word}
				</span>
			}
		/>
	)
}

export default HighlightedWord
