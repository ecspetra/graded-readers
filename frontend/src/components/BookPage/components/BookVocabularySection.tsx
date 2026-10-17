import { useState } from 'react'
import { useParams } from 'react-router-dom'
import Button from '../../Elements/Button/Button'
import VocabularyGrid from '../../Vocabulary/components/VocabularyGrid'
import VocabularyListState from '../../Vocabulary/components/VocabularyListState'
import { useBookPageContext } from '../context/BookPageContext'
import { useBookProgress } from '../hooks/useBookProgress'

const WORDS_PAGE_SIZE = 5

const BookVocabularySection: React.FC = () => {
	const { bookId } = useParams<{ bookId: string }>()
	const book = useBookPageContext()
	const { vocabularyWords: words, removeWord: onRemove } = useBookProgress(bookId, book)
	const [visibleCount, setVisibleCount] = useState(WORDS_PAGE_SIZE)

	const isEmpty = words.length === 0
	const listTotal = `${words.length} word${words.length === 1 ? '' : 's'} saved`
	const hasMore = visibleCount < words.length
	const items = words.slice(0, visibleCount)

	const onLoadMore = () => setVisibleCount((n) => n + WORDS_PAGE_SIZE)

	return (
		<VocabularyListState
			isLoading={false}
			isEmpty={isEmpty}
			isFiltered={false}
			isCompactLayout={true}
			listTotal={listTotal}
		>
			<VocabularyGrid filtered={items} onRemove={onRemove} layout="compactGrid" />
			{hasMore && (
				<Button
					buttonType="default"
					buttonSize="small"
					classNames="w-fit mx-auto mt-4"
					onClick={onLoadMore}
				>
					Show more
				</Button>
			)}
		</VocabularyListState>
	)
}

export default BookVocabularySection
