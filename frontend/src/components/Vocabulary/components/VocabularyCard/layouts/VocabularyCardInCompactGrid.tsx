import React from 'react'
import { getLanguageName } from '../../../../../handlers/languageHandlers'
import { highlightWordInSentence } from '../../../../../handlers/vocabularyHandlers'
import Label from '../../../../Elements/Label/Label'
import { type VocabularyListItem } from '../../../model/types'
import RemoveWordButton from '../shared/RemoveWordButton'

interface VocabularyCardInCompactGridProps {
	word: VocabularyListItem
	onRemove: (bookId: string, word: string) => void
}

const VocabularyCardInCompactGrid: React.FC<VocabularyCardInCompactGridProps> = ({
	word,
	onRemove,
}) => (
	<div className="group flex justify-between items-center gap-8 [&:not(:last-child)]:mb-3 [&:not(:last-child)]:pb-3 border-mist_gray [&:not(:last-child)]:border-b">
		<div className="flex-1 min-w-0">
			<div className="flex items-center gap-2 mb-1">
				<span className="font-bold text-base">{word.word}</span>
				<Label labelType="language">{getLanguageName(word.language, [word.language])}</Label>
			</div>
			{word.sentence ? (
				<p className="text-text_secondary_color text-sm">
					"{highlightWordInSentence(word.sentence, word.word)}"
				</p>
			) : null}
		</div>
		<RemoveWordButton
			onClick={() => onRemove(word.bookId, word.word)}
			classNames="opacity-0 group-hover:opacity-100 transition-opacity"
		/>
	</div>
)

export default VocabularyCardInCompactGrid
