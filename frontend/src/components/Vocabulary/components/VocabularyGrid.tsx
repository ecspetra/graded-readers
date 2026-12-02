import { cn } from '../../../lib/cn'
import type { VocabularyListItem, VocabularyListLayout } from '../model/types'
import VocabularyCard from './VocabularyCard/VocabularyCard'

interface VocabularyGridProps {
	words: VocabularyListItem[]
	onRemove: (id: string) => void
	layout: VocabularyListLayout
	showLanguage?: boolean
}

const LAYOUT_CLASS_NAMES: Record<VocabularyListLayout, string> = {
	verticalList: 'flex flex-col gap-4 sm:gap-6',
	largeGrid: 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6',
	compactGrid: 'grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-4',
}

const VocabularyGrid = ({ words, onRemove, layout, showLanguage }: VocabularyGridProps) => (
	<ul className={cn(LAYOUT_CLASS_NAMES[layout])}>
		{words.map((word) => (
			<VocabularyCard
				key={word.id}
				word={word}
				layout={layout}
				onRemove={onRemove}
				showLanguage={showLanguage}
			/>
		))}
	</ul>
)

export default VocabularyGrid
