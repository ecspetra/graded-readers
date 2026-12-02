import { GENRE } from '../../../config/genres'
import { getLevelLabel } from '../../../config/languageLevelFilters'
import { getLanguageName } from '../../../handlers/languageHandlers'
import { EMPTY_BOOKS_FILTERS, type BooksListFiltersState } from '../../Books/model/types'
import Button from '../../Elements/Button/Button'
import FilterTag from '../../Elements/FilterTag/FilterTag'
import { useBooksListContext } from './context'

type FilterKey = keyof BooksListFiltersState

const FILTER_LABELS: Record<FilterKey, (value: string) => string> = {
	search: (value) => `“${value}”`,
	language: getLanguageName,
	level: getLevelLabel,
	genre: (value) => GENRE.find((genre) => genre.value === value)?.label ?? value,
}

const BooksListActiveFilters = () => {
	const { filters, setFilters, isFiltered } = useBooksListContext()

	if (!isFiltered) return null

	const tags = (Object.keys(FILTER_LABELS) as FilterKey[])
		.map((key) => ({ key, value: filters[key].trim() }))
		.filter(({ value }) => value)

	return (
		<div className="flex flex-wrap items-center gap-2 mt-4">
			{tags.map(({ key, value }) => (
				<FilterTag
					key={key}
					label={FILTER_LABELS[key](value)}
					onRemove={() => setFilters({ ...filters, [key]: '' })}
				/>
			))}
			<Button
				variant="text"
				onClick={() => setFilters(EMPTY_BOOKS_FILTERS)}
				className="ml-1 text-sm"
			>
				Clear all
			</Button>
		</div>
	)
}

export default BooksListActiveFilters
