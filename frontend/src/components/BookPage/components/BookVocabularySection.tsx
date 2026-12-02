import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { getLanguageName } from '../../../handlers/languageHandlers'
import { useAuth } from '../../../hooks/useAuth'
import { pluralize } from '../../../utils/string'
import Button from '../../Elements/Button/Button'
import VocabularyGrid from '../../Vocabulary/components/VocabularyGrid'
import VocabularyListState from '../../Vocabulary/components/VocabularyListState'
import { useBookVocabulary } from '../../Vocabulary/hooks/useBookVocabulary'
import { useVocabularyMutations } from '../../Vocabulary/hooks/useVocabularyMutations'
import { useBookPageContext } from '../context/BookPageContext'

const WORDS_PAGE_SIZE = 6

const BookVocabularySection = () => {
	const { id: bookId } = useBookPageContext()
	const navigate = useNavigate()
	const { user, isLoading: isAuthLoading } = useAuth()
	const { words, isLoading: isWordsLoading } = useBookVocabulary(user ? bookId : undefined)
	const { removeWord } = useVocabularyMutations()
	const [visibleCount, setVisibleCount] = useState(WORDS_PAGE_SIZE)

	const isGuest = !isAuthLoading && !user
	const isLoading = isAuthLoading || isWordsLoading
	const language = words[0]?.language
	const wordsSaved = `${pluralize(words.length, 'word')} saved`
	const listTotal = isGuest
		? ''
		: [wordsSaved, language && getLanguageName(language)].filter(Boolean).join(' · ')
	const nextCount = Math.min(WORDS_PAGE_SIZE, words.length - visibleCount)

	return (
		<VocabularyListState
			isLoading={isLoading}
			isEmpty={isGuest || (!isLoading && words.length === 0)}
			isFiltered={false}
			variant="card"
			listTotal={listTotal}
			isGuest={isGuest}
			onLoginClick={() => void navigate(ROUTES.AUTH)}
		>
			<VocabularyGrid
				words={words.slice(0, visibleCount)}
				onRemove={removeWord}
				layout="compactGrid"
				showLanguage={false}
			/>
			{nextCount > 0 && (
				<Button
					variant="default"
					size="small"
					className="mx-auto mt-4 w-fit"
					onClick={() => setVisibleCount((count) => count + WORDS_PAGE_SIZE)}
				>
					Show {nextCount} more
				</Button>
			)}
		</VocabularyListState>
	)
}

export default BookVocabularySection
