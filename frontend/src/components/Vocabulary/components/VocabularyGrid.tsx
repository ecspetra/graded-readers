import React from 'react'
import { type VocabularyListItem, type VocabularyListLayout } from '../model/types'
import VocabularyCard from './VocabularyCard/VocabularyCard'

interface VocabularyGridProps {
	filtered: VocabularyListItem[]
	onRemove: (bookId: string, word: string) => void
	layout: VocabularyListLayout
	showLanguage?: boolean
}

const VocabularyGrid: React.FC<VocabularyGridProps> = ({
	filtered,
	onRemove,
	layout,
	showLanguage,
}) => {
	const getVocabularyCard = (layout: VocabularyListLayout) => {
		return filtered.map((word) => (
			<VocabularyCard
				key={`${word.bookId}-${word.word}`}
				word={word}
				layout={layout}
				onRemove={onRemove}
				showLanguage={showLanguage}
			/>
		))
	}

	switch (layout) {
		case 'verticalList':
			return <>{getVocabularyCard('verticalList')}</>
		case 'largeGrid':
			return (
				<div className="gap-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
					{getVocabularyCard('largeGrid')}
				</div>
			)
		case 'compactGrid':
			return (
				<ul className="gap-4 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
					{getVocabularyCard('compactGrid')}
				</ul>
			)
	}
}

export default VocabularyGrid
