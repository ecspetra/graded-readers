import React, { useState } from 'react'
import Button from '../../Elements/Button/Button'
import VocabularyFilters from '../../Vocabulary/components/VocabularyFilters'
import VocabularyGrid from '../../Vocabulary/components/VocabularyGrid'
import VocabularyListState from '../../Vocabulary/components/VocabularyListState'
import { useVocabularyList } from '../../Vocabulary/hooks/useVocabularyList'
import { useVocabularyListFilters } from '../../Vocabulary/hooks/useVocabularyListFilters'
import { useVocabularyMutations } from '../../Vocabulary/hooks/useVocabularyMutations'
import { type VocabularyListLayout } from '../../Vocabulary/model/types'
import { type ListVariant } from '../ListState/ListState'

interface VocabularyListProps {
	variant?: ListVariant
	isShowFilters?: boolean
	bookId?: string
}

const VocabularyList: React.FC<VocabularyListProps> = ({
	variant = 'fullSize',
	isShowFilters,
	bookId,
}) => {
	const { removeWord } = useVocabularyMutations()

	const { filters, setFilters, isFiltered } = useVocabularyListFilters(bookId)

	const [listLayout, setListLayout] = useState<VocabularyListLayout>(
		variant === 'card' ? 'compactGrid' : 'verticalList',
	)

	const { items, total, stats, isEmpty, isLoading, isFetchingMore, hasMore, loadMore } =
		useVocabularyList(filters)

	const listTotal = `${total} word${total === 1 ? '' : 's'} saved`

	return (
		<div className="flex flex-col flex-1 w-full h-full">
			{isShowFilters && (
				<VocabularyFilters
					value={filters}
					onChange={setFilters}
					stats={stats}
					total={isLoading ? null : total}
					layout={listLayout}
					onLayoutChange={setListLayout}
				/>
			)}
			<VocabularyListState
				isLoading={isLoading}
				isEmpty={isEmpty}
				isFiltered={isFiltered}
				variant={variant}
				listTotal={listTotal}
			>
				<VocabularyGrid filtered={items} onRemove={removeWord} layout={listLayout} />
				{hasMore && (
					<Button
						buttonType="default"
						buttonSize="small"
						classNames="w-fit mx-auto mt-4"
						onClick={loadMore}
						isDisabled={isFetchingMore}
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
