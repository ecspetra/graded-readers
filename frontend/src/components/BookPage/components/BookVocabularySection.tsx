import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { getLanguageName } from '../../../handlers/languageHandlers'
import { useAuth } from '../../../hooks/useAuth'
import Button from '../../Elements/Button/Button'
import VocabularyGrid from '../../Vocabulary/components/VocabularyGrid'
import VocabularyListState from '../../Vocabulary/components/VocabularyListState'
import { useBookVocabulary } from '../../Vocabulary/hooks/useBookVocabulary'
import { useVocabularyMutations } from '../../Vocabulary/hooks/useVocabularyMutations'

const WORDS_PAGE_SIZE = 6

const BookVocabularySection = () => {
	const { bookId } = useParams<{ bookId: string }>()
	const navigate = useNavigate()
	const { user, isLoading: isAuthLoading } = useAuth()
	const isGuest = !isAuthLoading && !user
	// Saved words belong to an account: a guest gets a prompt to log in, not a request
	const { words, isLoading: isWordsLoading } = useBookVocabulary(user ? bookId : undefined)
	const { removeWord: onRemove } = useVocabularyMutations()
	const [visibleCount, setVisibleCount] = useState(WORDS_PAGE_SIZE)

	const isLoading = isAuthLoading || isWordsLoading
	const isEmpty = isGuest || (!isLoading && words.length === 0)
	const wordsSaved = `${words.length} word${words.length === 1 ? '' : 's'} saved`
	const language = words[0]?.language
	const listTotal = isGuest
		? ''
		: language
			? `${wordsSaved} · ${getLanguageName(language, [language])}`
			: wordsSaved
	const hasMore = visibleCount < words.length
	const nextCount = Math.min(WORDS_PAGE_SIZE, words.length - visibleCount)
	const items = words.slice(0, visibleCount)

	const onLoadMore = () => setVisibleCount((n) => n + WORDS_PAGE_SIZE)

	return (
		<VocabularyListState
			isLoading={isLoading}
			isEmpty={isEmpty}
			isFiltered={false}
			variant="card"
			listTotal={listTotal}
			isGuest={isGuest}
			onLoginClick={() => void navigate(ROUTES.AUTH)}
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
