import { useState } from 'react'
import { pluralize } from '../../../utils/string'
import Button from '../../Elements/Button/Button'
import VocabularyFilters from '../../Vocabulary/components/VocabularyFilters'
import VocabularyGrid from '../../Vocabulary/components/VocabularyGrid'
import VocabularyListState from '../../Vocabulary/components/VocabularyListState'
import { useVocabularyList } from '../../Vocabulary/hooks/useVocabularyList'
import { useVocabularyListFilters } from '../../Vocabulary/hooks/useVocabularyListFilters'
import { useVocabularyMutations } from '../../Vocabulary/hooks/useVocabularyMutations'
import type { VocabularyListLayout } from '../../Vocabulary/model/types'
import type { ListVariant } from '../ListState/ListState'

interface VocabularyListProps {
	variant?: ListVariant
	isShowFilters?: boolean
	bookId?: string
}

const VocabularyList = ({
	variant = 'fullSize',
	isShowFilters = false,
	bookId,
}: VocabularyListProps) => {
	const { removeWord } = useVocabularyMutations()
	const { filters, setFilters, isFiltered } = useVocabularyListFilters(bookId)
	const [layout, setLayout] = useState<VocabularyListLayout>(
		variant === 'card' ? 'compactGrid' : 'verticalList',
	)
	const { items, total, stats, isEmpty, isLoading, isFetchingMore, hasMore, loadMore } =
		useVocabularyList(filters)

	return (
		<div className="flex flex-col flex-1 w-full h-full">
			{isShowFilters && (
				<VocabularyFilters
					value={filters}
					onChange={setFilters}
					stats={stats}
					total={isLoading ? null : total}
					layout={layout}
					onLayoutChange={setLayout}
				/>
			)}
			<VocabularyListState
				isLoading={isLoading}
				isEmpty={isEmpty}
				isFiltered={isFiltered}
				variant={variant}
				listTotal={`${pluralize(total, 'word')} saved`}
			>
				<VocabularyGrid words={items} onRemove={removeWord} layout={layout} />
				{hasMore && (
					<Button
						variant="default"
						size="small"
						className="mx-auto mt-4 w-fit"
						onClick={loadMore}
						isLoading={isFetchingMore}
					>
						Show more
					</Button>
				)}
			</VocabularyListState>
		</div>
	)
}

export default VocabularyList
