import React from 'react'
import { useThemeContext } from '../../../context/ThemeContext'
import { type BookListItem } from '../../../types/book'
import Button from '../../Elements/Button/Button'
import SelectField from '../../Elements/SelectField/SelectField'
import StatisticsItem from '../../Elements/StatisticsItem/StatisticsItem'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import DownloadIcon from '../../Elements/SVGElements/DownloadIcon'
import EarthIcon from '../../Elements/SVGElements/EarthIcon'
import GridLayoutIcon from '../../Elements/SVGElements/GridLayoutIcon'
import ListLayoutIcon from '../../Elements/SVGElements/ListLayoutIcon'
import NewWordsAddedIcon from '../../Elements/SVGElements/NewWordsAddedIcon'
import SearchIcon from '../../Elements/SVGElements/SearchIcon'
import Title from '../../Title/Title'
import { useVocabularyFilterOptions } from '../hooks/useVocabularyFilterOptions'
import { type VocabularyListFiltersState, type VocabularyListLayout } from '../model/types'

interface VocabularyStats {
	totalWords: number
	booksWithWords: number
	uniqueLanguages: number
}

interface VocabularyFiltersProps {
	value: VocabularyListFiltersState
	onChange: (next: VocabularyListFiltersState) => void
	books: BookListItem[]
	stats: VocabularyStats
	layout: VocabularyListLayout
	onLayoutChange: (layout: VocabularyListLayout) => void
}

const STATS_CONFIG = (stats: VocabularyStats) => [
	{
		title: 'Saved Words',
		iconColor: 'rgb(var(--color-sunset-glow))',
		backgroundColor: 'sunset-glow',
		value: stats.totalWords,
		icon: <NewWordsAddedIcon />,
		backgroundIcon: <NewWordsAddedIcon gradientColor="rgb(var(--color-sunset-glow))" />,
	},
	{
		title: 'Books',
		iconColor: 'rgb(var(--color-royal-lilac))',
		backgroundColor: 'royal-lilac',
		value: stats.booksWithWords,
		icon: <BooksFinishedIcon />,
		backgroundIcon: <BooksFinishedIcon gradientColor="rgb(var(--color-royal-lilac))" />,
	},
	{
		title: 'Languages',
		iconColor: 'rgb(var(--color-light-blue))',
		backgroundColor: 'light-blue',
		value: stats.uniqueLanguages,
		icon: <EarthIcon />,
		backgroundIcon: <EarthIcon gradientColor="rgb(var(--color-light-blue))" />,
	},
]

const VocabularyFilters: React.FC<VocabularyFiltersProps> = ({
	value,
	onChange,
	books,
	stats,
	layout,
	onLayoutChange,
}) => {
	const { isLightTheme } = useThemeContext()
	const { bookOptions, languageOptions } = useVocabularyFilterOptions(books)

	const set = <K extends keyof VocabularyListFiltersState>(
		key: K,
		v: VocabularyListFiltersState[K],
	) => onChange({ ...value, [key]: v })

	const activeLayoutButtonClassNames = isLightTheme
		? 'hover:!bg-lavender_gray hover:!border-transparent'
		: 'hover:!bg-iron_gray hover:!border-transparent'

	return (
		<div className="mb-8">
			<div className="flex justify-between items-start mb-8">
				<div>
					<Title titleType="h3" classNames="mb-2 mt-1">
						My Vocabulary
					</Title>
					<p className="font-medium text-text_secondary_color">
						Track and master the vocabulary you've discovered across your readings.
					</p>
				</div>
				<Button
					buttonType="default"
					buttonIcon={<DownloadIcon />}
					isDisabled={stats.totalWords === 0}
				>
					Export Vocabulary
				</Button>
			</div>

			{stats.totalWords > 0 && (
				<div className="gap-6 grid grid-cols-3 mb-8">
					{STATS_CONFIG(stats).map((item) => (
						<StatisticsItem key={item.title} item={item} />
					))}
				</div>
			)}

			<div className="flex gap-3">
				<div
					className={`flex items-center gap-2 flex-1 px-4 h-11 rounded-xl border ${
						isLightTheme ? 'bg-white border-pale_gray' : 'bg-slate_black border-iron_gray'
					}`}
				>
					<SearchIcon classNames="size-4 flex-none text-text_secondary_color" />
					<input
						type="text"
						value={value.search}
						onChange={(e) => set('search', e.target.value)}
						placeholder="Search your vocabulary..."
						className="flex-1 bg-transparent outline-none placeholder:text-text_secondary_color text-sm"
					/>
				</div>
				<div className="w-48">
					<SelectField
						options={bookOptions}
						value={value.bookId}
						onChange={(v) => set('bookId', String(v))}
					/>
				</div>
				<div className="w-48">
					<SelectField
						options={languageOptions}
						value={value.language}
						onChange={(v) => set('language', String(v))}
					/>
				</div>
				<div className="flex gap-2">
					<Button
						buttonType="default"
						buttonSize="small"
						buttonIcon={<ListLayoutIcon />}
						isButtonActivated={layout === 'verticalList'}
						onClick={() => onLayoutChange('verticalList')}
						classNames={layout === 'verticalList' ? activeLayoutButtonClassNames : ''}
					/>
					<Button
						buttonType="default"
						buttonSize="small"
						buttonIcon={<GridLayoutIcon />}
						isButtonActivated={layout === 'largeGrid'}
						onClick={() => onLayoutChange('largeGrid')}
						classNames={layout === 'largeGrid' ? activeLayoutButtonClassNames : ''}
					/>
				</div>
			</div>
		</div>
	)
}

export default VocabularyFilters
