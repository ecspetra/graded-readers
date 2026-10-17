import React from 'react'
import { highlightWordInSentence } from '../../../../../handlers/vocabularyHandlers'
import { type VocabularyListItem } from '../../../model/types'
import DecorativeBar from '../shared/DecorativeBar'
import RemoveWordButton from '../shared/RemoveWordButton'
import SourceBookInfo from '../shared/SourceBookInfo'
import WordHeader from '../shared/WordHeader'

interface VocabularyCardInLargeGridProps {
	word: VocabularyListItem
	onRemove: (bookId: string, word: string) => void
}

const VocabularyCardInLargeGrid: React.FC<VocabularyCardInLargeGridProps> = ({
	word,
	onRemove,
}) => (
	<div className="relative flex flex-col justify-start items-start p-6 w-full max-w-[calc((100%-3rem)/3)] overflow-hidden card">
		<DecorativeBar heightClassNames="h-[80%]" />
		<WordHeader word={word.word} language={word.language} />
		{word.sentence ? (
			<p className="mb-7 pb-6 border-mist_gray border-b w-full text-text_secondary_color">
				"{highlightWordInSentence(word.sentence, word.word)}"
			</p>
		) : null}
		<div className="flex justify-between items-end mt-auto w-full">
			<SourceBookInfo bookName={word.bookName} />
			<RemoveWordButton onClick={() => onRemove(word.bookId, word.word)} />
		</div>
	</div>
)

export default VocabularyCardInLargeGrid
