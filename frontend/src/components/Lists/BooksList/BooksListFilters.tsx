import { BOOKS_LISTS } from '../../../types/book'
import { useGetBooksListFilters } from '../../Books/hooks/useGetBooksListFilters'
import { type BooksListFiltersState } from '../../Books/model/types'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import SelectField from '../../Elements/SelectField/SelectField'
import SearchIcon from '../../Elements/SVGElements/SearchIcon'
import BooksListActiveFilters from './BooksListActiveFilters'
import { useBooksListContext } from './context'
import Title from "../../Title/Title.tsx";

const BooksListFilters: React.FC = () => {
	const { total, isInitialLoading, filters, setFilters, listType } = useBooksListContext()
	const { availableLanguages, levelOptions, genreOptions } = useGetBooksListFilters()

	const set = <K extends keyof BooksListFiltersState>(key: K, v: BooksListFiltersState[K]) => {
		setFilters({
			...filters,
			[key]: v,
		})
	}

	return (
		// Шапка из сохранённого варианта; на сером фоне исходной страницы поиск белый, а не цвета mist
		<div className="mb-8 font-trail text-tr-ink">
			<div className="flex lg:flex-row flex-col lg:justify-between lg:items-end gap-6 mb-6">
				<div>
					<Title titleType="h2" classNames="!mb-2 text-tr-ink">
						{BOOKS_LISTS[listType].label}
					</Title>
					<p className="text-tr-soft text-base">Discover books adapted to your language level</p>
				</div>
				<label className="group relative flex items-center w-full lg:max-w-[420px]">
					<span className="sr-only">Search book</span>
					<SearchIcon classNames="absolute left-4 size-5 text-tr-soft pointer-events-none" />
					<input
						type="search"
						name="book-search"
						placeholder="Search book..."
						value={filters.search}
						onChange={(e) => set('search', e.target.value)}
						className="bg-tr-ground [.dark_&]:bg-tr-mist pr-5 pl-12 border border-transparent rounded-xl w-full h-12 font-medium text-tr-ink placeholder:text-tr-soft text-base transition-colors duration-200"
					/>
				</label>
			</div>
			<div className="flex flex-wrap items-center gap-3 w-full">
					<LanguageSelect
                        classNames="sm:max-w-[200px]"
						availableLanguages={availableLanguages}
						selectedLanguage={filters.language}
						onChange={(lang: string) => {
							setFilters({
								...filters,
								language: lang,
								level: '',
							})
						}}
					/>
					<SelectField
                        classNames="sm:max-w-[200px]"
						options={levelOptions}
						placeholder="All Levels"
						value={filters.level}
						onChange={(v) => set('level', String(v))}
					/>
					<SelectField
                        classNames="sm:max-w-[200px]"
						options={genreOptions}
						placeholder="All Genres"
						value={filters.genre}
						onChange={(v) => set('genre', String(v))}
					/>
			</div>
			<BooksListActiveFilters />
			{/* Количество найденных книг — под фильтрами, чтобы не теснить селекты */}
			{!isInitialLoading && total > 0 && (
				<p className="mt-4 font-medium text-[15px] text-tr-soft tabular-nums">
					{total} {total === 1 ? 'book' : 'books'}
				</p>
			)}
		</div>
	)
}

export default BooksListFilters
