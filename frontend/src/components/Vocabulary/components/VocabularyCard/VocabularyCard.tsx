import React from 'react'
import { type VocabularyListItem, type VocabularyListLayout } from '../../model/types'
import VocabularyCardInCompactGrid from './layouts/VocabularyCardInCompactGrid'
import VocabularyCardInLargeGrid from './layouts/VocabularyCardInLargeGrid'
import VocabularyCardInVerticalList from './layouts/VocabularyCardInVerticalList'

interface VocabularyCardProps {
	word: VocabularyListItem
	onRemove: (bookId: string, word: string) => void
	layout: VocabularyListLayout
	showLanguage?: boolean
}

const VocabularyCard: React.FC<VocabularyCardProps> = ({
	word,
	onRemove,
	layout,
	showLanguage,
}) => {
	switch (layout) {
		case 'compactGrid':
			return (
				<VocabularyCardInCompactGrid word={word} onRemove={onRemove} showLanguage={showLanguage} />
			)
		case 'largeGrid':
			return <VocabularyCardInLargeGrid word={word} onRemove={onRemove} />
		case 'verticalList':
			return <VocabularyCardInVerticalList word={word} onRemove={onRemove} />
	}
}

export default VocabularyCard
