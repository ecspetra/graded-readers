import React from 'react'
import { type VocabularyListItem, type VocabularyListLayout } from '../model/types'
import VocabularyCard from './VocabularyCard/VocabularyCard'

interface VocabularyGridProps {
	filtered: VocabularyListItem[]
	onRemove: (bookId: string, word: string) => void
	layout: VocabularyListLayout
}

const VocabularyGrid: React.FC<VocabularyGridProps> = ({ filtered, onRemove, layout }) => {
	const getVocabularyCard = (layout: VocabularyListLayout) => {
		return filtered.map((word) => (
			<VocabularyCard
				key={`${word.bookId}-${word.word}`}
				word={word}
				layout={layout}
				onRemove={onRemove}
			/>
		))
	}

	switch (layout) {
		case 'verticalList':
			return <>{getVocabularyCard('verticalList')}</>
		case 'largeGrid':
			return (
				<div className="flex flex-wrap justify-start items-stretch gap-6">
					{getVocabularyCard('largeGrid')}
				</div>
			)
		case 'compactGrid':
			return <div className="p-6 card">{getVocabularyCard('compactGrid')}</div>
	}
}

export default VocabularyGrid
