import React, { useState } from 'react'
import { getAllVocabularyApi } from '../../../api/vocabulary'
import { useToastApi } from '../../../api/toast-api'
import { downloadVocabularyCsv } from '../../../handlers/exportVocabulary'
import Button from '../../Elements/Button/Button'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import SelectField from '../../Elements/SelectField/SelectField'
import StatisticsItem from '../../Elements/StatisticsItem/StatisticsItem'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import DownloadIcon from '../../Elements/SVGElements/DownloadIcon'
import EarthIcon from '../../Elements/SVGElements/EarthIcon'
import GridLayoutIcon from '../../Elements/SVGElements/GridLayoutIcon'
import ListLayoutIcon from '../../Elements/SVGElements/ListLayoutIcon'
import NewWordsAddedIcon from '../../Elements/SVGElements/NewWordsAddedIcon'
import Title from '../../Title/Title'
import { useVocabularyFilterOptions } from '../hooks/useVocabularyFilterOptions'
import {
	type VocabularyListFiltersState,
	type VocabularyListLayout,
	type VocabularyStats,
} from '../model/types'

interface VocabularyFiltersProps {
	value: VocabularyListFiltersState
	onChange: (next: VocabularyListFiltersState) => void
	stats: VocabularyStats
	// Сколько слов подходит под фильтры; null — список ещё грузится
	total: number | null
	layout: VocabularyListLayout
	onLayoutChange: (layout: VocabularyListLayout) => void
}

const STATS_CONFIG = (stats: VocabularyStats) => [
	{
		title: 'Saved Words',
		iconColor: 'var(--palette-sunset-glow)',
		backgroundColor: 'sunset-glow',
		value: stats.totalWords,
		icon: <NewWordsAddedIcon />,
		backgroundIcon: <NewWordsAddedIcon gradientColor="var(--palette-sunset-glow)" />,
	},
	{
		title: 'Books',
		iconColor: 'var(--accent)',
		backgroundColor: 'royal-lilac',
		value: stats.booksWithWords,
		icon: <BooksFinishedIcon />,
		backgroundIcon: <BooksFinishedIcon gradientColor="var(--accent)" />,
	},
	{
		title: 'Languages',
		iconColor: 'var(--palette-light-blue)',
		backgroundColor: 'light-blue',
		value: stats.uniqueLanguages,
		icon: <EarthIcon />,
		backgroundIcon: <EarthIcon gradientColor="var(--palette-light-blue)" />,
	},
]

const VocabularyFilters: React.FC<VocabularyFiltersProps> = ({
	value,
	onChange,
	stats,
	total,
	layout,
	onLayoutChange,
}) => {
	const { bookOptions, languages } = useVocabularyFilterOptions()

	const set = <K extends keyof VocabularyListFiltersState>(
		key: K,
		v: VocabularyListFiltersState[K],
	) => onChange({ ...value, [key]: v })

	const activeLayoutButtonClassNames = 'hover:!bg-hover hover:!border-transparent'
	const { toast } = useToastApi()
	const [isExporting, setIsExporting] = useState(false)

	const handleExport = async () => {
		setIsExporting(true)
		try {
			downloadVocabularyCsv(await getAllVocabularyApi())
		} catch {
			toast.error('Could not export the vocabulary. Please try again.')
		} finally {
			setIsExporting(false)
		}
	}

	return (
		<div className="mb-8">
			<div className="flex sm:flex-row flex-col justify-between items-start gap-4 mb-8">
				<div>
					<Title titleType="h3" classNames="mb-2 mt-1">
						My Vocabulary
					</Title>
					<p className="font-medium text-ink-muted">
						Track and master the vocabulary you've discovered across your readings.
					</p>
				</div>
				<Button
					buttonType="default"
					buttonIcon={<DownloadIcon />}
					isDisabled={stats.totalWords === 0}
					isLoading={isExporting}
					onClick={handleExport}
					classNames="flex-none"
				>
					Export Vocabulary
				</Button>
			</div>

			{stats.totalWords > 0 && (
				// Три колонки или одна, без раскладки 2 + 1. Считается по ширине блока
				// (container query), а не экрана: рядом сайдбар
				<div className="@container mb-8">
					<div className="items-start gap-6 grid grid-cols-1 @min-[708px]:grid-cols-3">
						{STATS_CONFIG(stats).map((item) => (
							<StatisticsItem key={item.title} item={item} />
						))}
					</div>
				</div>
			)}

			<div className="flex-col sm:flex-row flex flex-wrap items-center gap-3">
				<SelectField
					classNames="flex-1 sm:flex-none min-w-0 sm:w-56"
					options={bookOptions}
					placeholder="All Books"
					value={value.bookId}
					onChange={(v) => set('bookId', String(v))}
				/>
				<LanguageSelect
					classNames="flex-1 sm:flex-none min-w-0 sm:w-56"
					availableLanguages={languages}
					selectedLanguage={value.language}
					onChange={(lang) => set('language', lang)}
				/>
				<div className="hidden sm:flex gap-2 ml-auto">
					<Button
						buttonType="default"
						buttonSize="small"
						aria-label="List layout"
						buttonIcon={<ListLayoutIcon />}
						isButtonActivated={layout === 'verticalList'}
						onClick={() => onLayoutChange('verticalList')}
						classNames={layout === 'verticalList' ? activeLayoutButtonClassNames : ''}
					/>
					<Button
						buttonType="default"
						buttonSize="small"
						aria-label="Grid layout"
						buttonIcon={<GridLayoutIcon />}
						isButtonActivated={layout === 'largeGrid'}
						onClick={() => onLayoutChange('largeGrid')}
						classNames={layout === 'largeGrid' ? activeLayoutButtonClassNames : ''}
					/>
				</div>
			</div>
			{!!total && (
				<p className="mt-4 font-medium text-ink-muted text-[15px] tabular-nums">
					{total} {total === 1 ? 'word' : 'words'}
				</p>
			)}
		</div>
	)
}

export default VocabularyFilters
