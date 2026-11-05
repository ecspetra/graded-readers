import React from 'react'
import { highlightWordInSentence } from '../../../../../handlers/vocabularyHandlers'
import { type VocabularyListItem } from '../../../model/types'
import RemoveWordButton from '../shared/RemoveWordButton'
import WordSource from '../shared/WordSource'
import WordTitle from '../shared/WordTitle'

interface VocabularyCardInVerticalListProps {
	word: VocabularyListItem
	onRemove: (bookId: string, word: string) => void
}

const VocabularyCardInVerticalList: React.FC<VocabularyCardInVerticalListProps> = ({
	word,
	onRemove,
}) => (
	<div className="flex flex-col mb-6 p-6 card">
		<div className="flex justify-between items-start gap-4">
			<WordTitle word={word.word} language={word.language} />
			<RemoveWordButton word={word.word} onClick={() => onRemove(word.bookId, word.word)}>
				Remove
			</RemoveWordButton>
		</div>
		{word.sentence ? (
			<p className="mt-2 max-w-[70ch] text-ink-soft leading-relaxed">
				“{highlightWordInSentence(word.sentence, word.word)}”
			</p>
		) : null}
		<WordSource language={word.language} bookName={word.bookName} classNames="mt-5" />
	</div>
)

export default VocabularyCardInVerticalList
