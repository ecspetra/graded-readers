import { type VocabularyListItem, type VocabularyListLayout } from '../model/types'
import VocabularyCard from './VocabularyCard/VocabularyCard'

interface VocabularyGridProps {
	filtered: VocabularyListItem[]
	onRemove: (id: string) => void
	layout: VocabularyListLayout
	showLanguage?: boolean
}

const VocabularyGrid = ({ filtered, onRemove, layout, showLanguage }: VocabularyGridProps) => {
	const getVocabularyCard = (layout: VocabularyListLayout) => {
		return filtered.map((word) => (
			<VocabularyCard
				key={word.id}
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
