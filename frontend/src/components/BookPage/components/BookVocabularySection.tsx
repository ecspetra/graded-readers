import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { getLanguageName } from '../../../handlers/languageHandlers'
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
	const wordsSaved = `${words.length} word${words.length === 1 ? '' : 's'} saved`
	// У версии книги один язык, поэтому он указан один раз в шапке, а не в каждой строке
	const listTotal = isEmpty
		? wordsSaved
		: `${wordsSaved} · ${getLanguageName(words[0].language, [words[0].language])}`
	const hasMore = visibleCount < words.length
	const nextCount = Math.min(WORDS_PAGE_SIZE, words.length - visibleCount)
	const items = words.slice(0, visibleCount)

	const onLoadMore = () => setVisibleCount((n) => n + WORDS_PAGE_SIZE)

	return (
		<VocabularyListState
			isLoading={false}
			isEmpty={isEmpty}
			isFiltered={false}
			variant="card"
			listTotal={listTotal}
		>
			<VocabularyGrid
				filtered={items}
				onRemove={onRemove}
				layout="compactGrid"
				showLanguage={false}
			/>
			{hasMore && (
				<Button
					buttonType="default"
					buttonSize="small"
					classNames="w-fit mx-auto mt-4"
					onClick={onLoadMore}
				>
					Show {nextCount} more
				</Button>
			)}
		</VocabularyListState>
	)
}

export default BookVocabularySection
