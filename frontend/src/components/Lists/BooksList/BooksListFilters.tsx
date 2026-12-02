import { GENRE } from '../../../config/genres'
import { LANGUAGE_LEVEL_SELECT_OPTIONS } from '../../../config/languageLevelFilters'
import { SUPPORTED_LANGUAGE_CODES } from '../../../config/languages'
import { BOOKS_LISTS } from '../../../types/book'
import { pluralize } from '../../../utils/string'
import type { BooksListFiltersState } from '../../Books/model/types'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import SelectField from '../../Elements/SelectField/SelectField'
import SearchIcon from '../../Elements/SVGElements/SearchIcon'
import Title from '../../Title/Title'
import BooksListActiveFilters from './BooksListActiveFilters'
import { useBooksListContext } from './context'

const FILTER_CLASS_NAME = 'sm:w-[200px] sm:flex-none'

const BooksListFilters = () => {
	const { total, isInitialLoading, filters, setFilters, listType } = useBooksListContext()

	const setFilter = <K extends keyof BooksListFiltersState>(
		key: K,
		value: BooksListFiltersState[K],
	) => setFilters({ ...filters, [key]: value })

	return (
		<div className="mb-8">
			<div className="flex lg:flex-row flex-col lg:justify-between lg:items-end gap-4 lg:gap-6 mb-6">
				<div>
					<Title titleType="h2" as="h1" className="mb-2">
						{BOOKS_LISTS[listType].label}
					</Title>
					<p className="text-ink-soft text-base">Discover books adapted to your language level</p>
				</div>
				<label className="relative flex items-center w-full lg:max-w-[420px]">
					<span className="sr-only">Search books</span>
					<SearchIcon className="left-4 absolute size-5 text-ink-soft pointer-events-none" />
					<input
						type="search"
						name="book-search"
						placeholder="Search book..."
						enterKeyHint="search"
						value={filters.search}
						onChange={(event) => setFilter('search', event.target.value)}
						className="bg-raised pr-5 pl-12 border border-transparent focus:border-accent rounded-xl w-full h-12 font-medium text-ink text-base transition-colors duration-200"
					/>
				</label>
			</div>
			<div className="flex sm:flex-row flex-col sm:flex-wrap gap-3 w-full">
				<LanguageSelect
					className={FILTER_CLASS_NAME}
					languages={SUPPORTED_LANGUAGE_CODES}
					value={filters.language}
					onChange={(language) => setFilters({ ...filters, language, level: '' })}
				/>
				<SelectField
					className={FILTER_CLASS_NAME}
					options={LANGUAGE_LEVEL_SELECT_OPTIONS}
					placeholder="All Levels"
					value={filters.level}
					onChange={(level) => setFilter('level', level)}
				/>
				<SelectField
					className={FILTER_CLASS_NAME}
					options={GENRE}
					placeholder="All Genres"
					value={filters.genre}
					onChange={(genre) => setFilter('genre', genre)}
				/>
			</div>
			<BooksListActiveFilters />
			{!isInitialLoading && total > 0 && (
				<p className="mt-4 font-medium text-[15px] text-ink-soft tabular-nums" aria-live="polite">
					{pluralize(total, 'book')}
				</p>
			)}
		</div>
	)
}

export default BooksListFilters
