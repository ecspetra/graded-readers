import { LANGUAGE_LEVEL, type LANGUAGE_LEVEL_KEY } from '../../../config/languageLevelFilters'
import { BOOKS_LISTS } from '../../../types/book'
import { useGetBooksListFilters } from '../../Books/hooks/useGetBooksListFilters'
import { type BooksListFiltersState } from '../../Books/model/types'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import { LevelDot } from '../../Elements/LevelMark/LevelMark'
import SelectField, { type SelectFieldOption } from '../../Elements/SelectField/SelectField'
import SearchIcon from '../../Elements/SVGElements/SearchIcon'
import { useBooksListContext } from './context'
import Title from "../../Title/Title.tsx";

// В выпадающем списке уровни идут лестницей A1 → C2, каждый с цветом своей группы
const renderLevelOption = (option: SelectFieldOption) => {
	const level = String(option.value)

	return (
		<>
			<LevelDot level={level} />
			<span className="w-6 font-semibold">{level}</span>
			<span className="text-tr-soft">{LANGUAGE_LEVEL[level as LANGUAGE_LEVEL_KEY]}</span>
		</>
	)
}

const BooksListFilters: React.FC = () => {
	const { books, total, isInitialLoading, filters, setFilters, listType } = useBooksListContext()
	const { availableLanguages, levelOptions, genreOptions } = useGetBooksListFilters(books)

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
						className="bg-tr-ground [.dark_&]:bg-tr-mist pr-5 pl-12 border border-transparent focus:border-tr-ink rounded-xl outline-none w-full h-12 font-medium text-tr-ink placeholder:text-tr-soft text-base transition-colors duration-200"
					/>
				</label>
			</div>
			<div className="flex sm:flex-row flex-col sm:justify-between sm:items-center gap-3 sm:gap-4">
				<div className="flex flex-wrap items-center gap-2 w-full">
					<LanguageSelect
                        classNames="max-w-[200px]"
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
                        classNames="max-w-[200px]"
						options={levelOptions}
						placeholder="All Levels"
						value={filters.level}
						onChange={(v) => set('level', String(v))}
						renderOptionLabel={renderLevelOption}
					/>
					<SelectField
                        classNames="max-w-[200px]"
						options={genreOptions}
						placeholder="All Genres"
						value={filters.genre}
						onChange={(v) => set('genre', String(v))}
					/>
				</div>
				{!isInitialLoading && total > 0 && (
					<span className="flex-none font-medium text-[15px] text-tr-soft tabular-nums">
						{total} {total === 1 ? 'book' : 'books'}
					</span>
				)}
			</div>
		</div>
	)
}

export default BooksListFilters
