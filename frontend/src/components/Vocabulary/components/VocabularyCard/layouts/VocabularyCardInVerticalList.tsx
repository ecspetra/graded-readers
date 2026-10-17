import React from 'react'
import { highlightWordInSentence } from '../../../../../handlers/vocabularyHandlers'
import { type VocabularyListItem } from '../../../model/types'
import DecorativeBar from '../shared/DecorativeBar'
import RemoveWordButton from '../shared/RemoveWordButton'
import SourceBookInfo from '../shared/SourceBookInfo'
import WordHeader from '../shared/WordHeader'

interface VocabularyCardInVerticalListProps {
	word: VocabularyListItem
	onRemove: (bookId: string, word: string) => void
}

const VocabularyCardInVerticalList: React.FC<VocabularyCardInVerticalListProps> = ({
	word,
	onRemove,
}) => (
	<div className="relative flex justify-between items-start gap-12 mb-6 p-6 overflow-hidden card">
		<DecorativeBar heightClassNames="h-[66%]" />
		<div className="flex-1 min-w-0">
			<WordHeader word={word.word} language={word.language} />
			{word.sentence ? (
				<p className="text-text_secondary_color">
					"{highlightWordInSentence(word.sentence, word.word)}"
				</p>
			) : null}
		</div>
		<div className="flex flex-none justify-between items-start gap-4 w-full max-w-[50%]">
			<div className="mt-3">
				<SourceBookInfo bookName={word.bookName} />
			</div>
			<RemoveWordButton onClick={() => onRemove(word.bookId, word.word)}>Remove</RemoveWordButton>
		</div>
	</div>
)

export default VocabularyCardInVerticalList
