import { BOOKS_LISTS } from '../../../types/book'
import { useGetBooksListFilters } from '../../Books/hooks/useGetBooksListFilters'
import { type BooksListFiltersState } from '../../Books/model/types'
import InputField from '../../Elements/InputField/InputField'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import SelectField from '../../Elements/SelectField/SelectField'
import SearchIcon from '../../Elements/SVGElements/SearchIcon'
import Title from '../../Title/Title'
import { useBooksListContext } from './context'

const BooksListFilters: React.FC = () => {
	const { books, filters, setFilters, listType } = useBooksListContext()
	const { availableLanguages, levelOptions, genreOptions } = useGetBooksListFilters(books)

	const set = <K extends keyof BooksListFiltersState>(key: K, v: BooksListFiltersState[K]) => {
		setFilters({
			...filters,
			[key]: v,
		})
	}

	return (
		<div className="mb-12">
			<div className="flex justify-between items-center gap-8 mb-10">
				<div>
					<Title titleType="h3" classNames="mb-2 mt-1">
						{BOOKS_LISTS[listType].label}
					</Title>
					<p className="font-medium text-text_secondary_color">
						Discover books adapted to your language level
					</p>
				</div>
				<InputField
					name="book-search"
					icon={<SearchIcon classNames="size-5" />}
					placeholder="Search book..."
					type="text"
					value={filters.search}
					onChange={(e) => set('search', e.target.value)}
					classNames="max-w-[50%]"
				/>
			</div>
			<div className="flex justify-between items-center gap-4">
				<LanguageSelect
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
					options={levelOptions}
					placeholder="All Levels"
					value={filters.level}
					onChange={(v) => set('level', String(v))}
				/>

				<SelectField
					options={genreOptions}
					placeholder="All Genres"
					value={filters.genre}
					onChange={(v) => set('genre', String(v))}
				/>
			</div>
			{/* {isShowAppliedFilter && (
				<div className="flex flex-wrap justify-start items-center gap-y-2 mt-6">
					<div className="mr-4 text-text_secondary_color text-sm">
						{totalBooks} result{totalBooks !== 1 && 's'}
					</div>
					<span className={`${isLightTheme ? 'bg-pale_gray' : 'bg-iron_gray'} w-[1px] h-8 mr-4`} />
					<div className="flex flex-wrap justify-start items-start gap-x-2 gap-y-2 mr-4">
						{selectedLanguage && (
							<CustomTag closable tagType="filterTag" onClose={() => setSelectedLanguage('')}>
								Language: {getLanguageName(selectedLanguage, availableLanguages)}
							</CustomTag>
						)}
						{selectedLevel && (
							<CustomTag closable tagType="filterTag" onClose={() => setSelectedLevel('')}>
								Level: {selectedLevel}
							</CustomTag>
						)}
						{searchTerm && (
							<CustomTag closable tagType="filterTag" onClose={() => setSearchTerm('')}>
								Search: {searchTerm}
							</CustomTag>
						)}
					</div>
					<Button buttonType="text" buttonSize="small" onClick={clearAllFilters}>
						Clear all
					</Button>
				</div>
			)} */}
		</div>
	)
}

export default BooksListFilters
