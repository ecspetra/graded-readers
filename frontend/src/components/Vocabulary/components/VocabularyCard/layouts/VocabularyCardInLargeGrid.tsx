import React from 'react'
import { highlightWordInSentence } from '../../../../../handlers/vocabularyHandlers'
import { type VocabularyListItem } from '../../../model/types'
import RemoveWordButton from '../shared/RemoveWordButton'
import WordSource from '../shared/WordSource'
import WordTitle from '../shared/WordTitle'

interface VocabularyCardInLargeGridProps {
	word: VocabularyListItem
	onRemove: (bookId: string, word: string) => void
}

const VocabularyCardInLargeGrid: React.FC<VocabularyCardInLargeGridProps> = ({
	word,
	onRemove,
}) => (
	<div className="flex flex-col p-6 card">
		<div className="flex justify-between items-start gap-3">
			<WordTitle word={word.word} language={word.language} />
			<RemoveWordButton word={word.word} onClick={() => onRemove(word.bookId, word.word)} />
		</div>
		{word.sentence ? (
			<p className="mt-2 mb-5 text-ink-soft leading-relaxed">
				“{highlightWordInSentence(word.sentence, word.word)}”
			</p>
		) : null}
		{/* Футер прижат к низу, чтобы источники в одном ряду стояли на одной линии */}
		<WordSource language={word.language} bookName={word.bookName} isStacked classNames="mt-auto" />
	</div>
)

export default VocabularyCardInLargeGrid
