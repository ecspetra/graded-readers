import { GENRE } from '../../../config/genres'
import { getLevelLabel } from '../../../config/languageLevelFilters'
import { getLanguageName } from '../../../handlers/languageHandlers'
import { type BooksListFiltersState } from '../../Books/model/types'
import Button from '../../Elements/Button/Button'
import FilterTag from '../../Elements/FilterTag/FilterTag'
import { useBooksListContext } from './context'

const EMPTY_FILTERS: BooksListFiltersState = { language: '', level: '', genre: '', search: '' }

// Теги выбранных фильтров под селектами: каждый можно снять по отдельности или все сразу
const BooksListActiveFilters: React.FC = () => {
	const { filters, setFilters, isFiltered } = useBooksListContext()

	if (!isFiltered) return null

	const remove = (key: keyof BooksListFiltersState) => setFilters({ ...filters, [key]: '' })

	const search = filters.search.trim()
	const tags = [
		search && { key: 'search' as const, text: `“${search}”` },
		filters.language && {
			key: 'language' as const,
			text: getLanguageName(filters.language, [filters.language]),
		},
		filters.level && {
			key: 'level' as const,
			text: getLevelLabel(filters.level),
		},
		filters.genre && {
			key: 'genre' as const,
			text: GENRE.find((g) => g.value === filters.genre)?.label ?? filters.genre,
		},
	].filter((tag): tag is { key: keyof BooksListFiltersState; text: string } => Boolean(tag))

	if (!tags.length) return null

	return (
		<div className="flex flex-wrap items-center gap-2 mt-4">
			{tags.map(({ key, text }) => (
				<FilterTag key={key} label={text} onRemove={() => remove(key)}>
					{text}
				</FilterTag>
			))}
			<Button buttonType="text" onClick={() => setFilters(EMPTY_FILTERS)} classNames="ml-1 text-sm">
				Clear all
			</Button>
		</div>
	)
}

export default BooksListActiveFilters
