import { useState } from 'react'
import { getAllVocabularyApi } from '../../../api/vocabulary'
import { downloadVocabularyCsv } from '../../../handlers/exportVocabulary'
import { useToastApi } from '../../../hooks/useToastApi'
import { pluralize } from '../../../utils/string'
import Button from '../../Elements/Button/Button'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import SelectField from '../../Elements/SelectField/SelectField'
import StatisticsItem, {
	type StatisticsItemData,
} from '../../Elements/StatisticsItem/StatisticsItem'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import DownloadIcon from '../../Elements/SVGElements/DownloadIcon'
import EarthIcon from '../../Elements/SVGElements/EarthIcon'
import GridLayoutIcon from '../../Elements/SVGElements/GridLayoutIcon'
import ListLayoutIcon from '../../Elements/SVGElements/ListLayoutIcon'
import NewWordsAddedIcon from '../../Elements/SVGElements/NewWordsAddedIcon'
import Title from '../../Title/Title'
import { useVocabularyStats } from '../hooks/useVocabularyStats'
import type {
	VocabularyListFiltersState,
	VocabularyListLayout,
	VocabularyStats,
} from '../model/types'

interface VocabularyFiltersProps {
	value: VocabularyListFiltersState
	onChange: (next: VocabularyListFiltersState) => void
	stats: VocabularyStats
	total: number | null
	layout: VocabularyListLayout
	onLayoutChange: (layout: VocabularyListLayout) => void
}

const LAYOUT_OPTIONS = [
	{ layout: 'verticalList', label: 'List layout', Icon: ListLayoutIcon },
	{ layout: 'largeGrid', label: 'Grid layout', Icon: GridLayoutIcon },
] as const

const FILTER_CLASS_NAME = 'sm:flex-none sm:w-56'

const getVocabularyStatistics = (stats: VocabularyStats): StatisticsItemData[] => [
	{ title: 'Saved Words', value: stats.totalWords, tone: 'sunset-glow', Icon: NewWordsAddedIcon },
	{ title: 'Books', value: stats.booksWithWords, tone: 'royal-lilac', Icon: BooksFinishedIcon },
	{ title: 'Languages', value: stats.uniqueLanguages, tone: 'light-blue', Icon: EarthIcon },
]

const VocabularyFilters = ({
	value,
	onChange,
	stats,
	total,
	layout,
	onLayoutChange,
}: VocabularyFiltersProps) => {
	const { bookOptions, languages } = useVocabularyStats()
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
			<div className="flex sm:flex-row flex-col justify-between sm:items-start gap-4 mb-6 sm:mb-8">
				<div>
					<Title titleType="h3" as="h1" className="mt-1 mb-2">
						My Vocabulary
					</Title>
					<p className="font-medium text-ink-muted">
						Track and master the vocabulary you’ve discovered across your readings.
					</p>
				</div>
				<Button
					variant="default"
					icon={<DownloadIcon />}
					disabled={stats.totalWords === 0}
					isLoading={isExporting}
					onClick={() => void handleExport()}
					className="flex-none max-sm:w-full"
				>
					Export Vocabulary
				</Button>
			</div>

			{stats.totalWords > 0 && (
				<div className="@container mb-6 sm:mb-8">
					<div className="items-start gap-4 sm:gap-6 grid grid-cols-1 @min-[480px]:grid-cols-2 @min-[708px]:grid-cols-3">
						{getVocabularyStatistics(stats).map((item) => (
							<StatisticsItem key={item.title} item={item} />
						))}
					</div>
				</div>
			)}

			<div className="flex sm:flex-row flex-col sm:flex-wrap sm:items-center gap-3">
				<SelectField
					className={FILTER_CLASS_NAME}
					options={bookOptions}
					placeholder="All Books"
					value={value.bookId}
					onChange={(bookId) => onChange({ ...value, bookId })}
				/>
				<LanguageSelect
					className={FILTER_CLASS_NAME}
					languages={languages}
					value={value.language}
					onChange={(language) => onChange({ ...value, language })}
				/>
				<div className="max-sm:hidden flex gap-2 ml-auto" role="group" aria-label="Layout">
					{LAYOUT_OPTIONS.map(({ layout: option, label, Icon }) => (
						<Button
							key={option}
							variant="default"
							size="small"
							aria-label={label}
							aria-pressed={layout === option}
							icon={<Icon />}
							isActive={layout === option}
							onClick={() => onLayoutChange(option)}
						/>
					))}
				</div>
			</div>
			{Boolean(total) && (
				<p className="mt-4 font-medium text-[15px] text-ink-muted tabular-nums" aria-live="polite">
					{pluralize(total ?? 0, 'word')}
				</p>
			)}
		</div>
	)
}

export default VocabularyFilters
