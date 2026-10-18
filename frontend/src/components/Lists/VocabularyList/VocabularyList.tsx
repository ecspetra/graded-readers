import React, { useState } from 'react'
import { useBooks } from '../../../hooks/useBooks'
import { useReaderStore } from '../../../store/useReaderStore'
import Button from '../../Elements/Button/Button'
import VocabularyFilters from '../../Vocabulary/components/VocabularyFilters'
import VocabularyGrid from '../../Vocabulary/components/VocabularyGrid'
import VocabularyListState from '../../Vocabulary/components/VocabularyListState'
import { useVocabularyList } from '../../Vocabulary/hooks/useVocabularyList'
import { useVocabularyListFilters } from '../../Vocabulary/hooks/useVocabularyListFilters'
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
	const removeWord = useReaderStore((s) => s.removeWord)

	const { filters, setFilters, isFiltered } = useVocabularyListFilters(bookId)

	const [listLayout, setListLayout] = useState<VocabularyListLayout>(
		variant === 'card' ? 'compactGrid' : 'verticalList',
	)

	const { books } = useBooks({ perPage: 100 })

	const { vocabularyList, filtered, total, isLoading, loadMore, stats } = useVocabularyList(
		filters,
		books,
	)

	const listTotal = `${total} word${total === 1 ? '' : 's'} saved`
	const isEmpty = !isLoading && vocabularyList.length === 0
	const hasMore = filtered.length < total

	return (
		<div className="flex flex-col flex-1 w-full h-full">
			{isShowFilters && (
				<VocabularyFilters
					value={filters}
					onChange={setFilters}
					books={books}
					stats={stats}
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
				<VocabularyGrid filtered={filtered} onRemove={removeWord} layout={listLayout} />
				{hasMore && (
					<Button
						buttonType="default"
						buttonSize="small"
						classNames="w-fit mx-auto mt-4"
						onClick={loadMore}
						isDisabled={isLoading}
						isLoading={isLoading}
					>
						Show more
					</Button>
				)}
			</VocabularyListState>
		</div>
	)
}

export default VocabularyList
