import { LANGUAGE_LEVEL, type LANGUAGE_LEVEL_KEY } from '../../../config/languageLevelFilters'
import { LEVEL_ORDER, sortLevels } from './LevelMark.utils'

// Уровни CEFR читаются как сложность тропы: цвет несёт группа (A / B / C), а не отдельный уровень
const BAND_TEXT_CLASS_NAMES = {
	A: 'text-tr-level-a',
	B: 'text-tr-level-b',
	C: 'text-tr-level-c',
} as const

const BAND_DOT_CLASS_NAMES = {
	A: 'bg-tr-level-a',
	B: 'bg-tr-level-b',
	C: 'bg-tr-level-c',
} as const

type LevelBand = keyof typeof BAND_DOT_CLASS_NAMES

const getLevelBand = (level: string): LevelBand => {
	const band = level.charAt(0).toUpperCase()
	return band === 'A' || band === 'B' || band === 'C' ? band : 'A'
}

interface LevelDotProps {
	level: string
	classNames?: string
}

export const LevelDot: React.FC<LevelDotProps> = ({ level, classNames = '' }) => (
	<span
		aria-hidden="true"
		className={`inline-block flex-none rounded-full size-2 ${BAND_DOT_CLASS_NAMES[getLevelBand(level)]} ${classNames}`}
	/>
)

// Шкала сложности как у тропы: шесть столбиков A1 → C2, закрашены до нижнего уровня книги
export const LevelBars: React.FC<LevelDotProps> = ({ level, classNames = '' }) => {
	const filledCount = LEVEL_ORDER.indexOf(level as LANGUAGE_LEVEL_KEY) + 1
	const filledClassNames = BAND_DOT_CLASS_NAMES[getLevelBand(level)]

	return (
		<span
			aria-hidden="true"
			className={`inline-flex flex-none items-end gap-[2px] h-3.5 ${classNames}`}
		>
			{LEVEL_ORDER.map((key, index) => (
				<span
					key={key}
					className={`block rounded-full w-[3px] ${index < filledCount ? filledClassNames : 'bg-tr-line'}`}
					style={{ height: `${40 + index * 12}%` }}
				/>
			))}
		</span>
	)
}

interface LevelMarkProps {
	levels: string[]
	isShowLevelName?: boolean
	indicator?: 'dot' | 'bars'
	classNames?: string
}

// «● B1 Intermediate» для одного уровня; «● B1+ Intermediate», если есть версии от B1 и выше
const LevelMark: React.FC<LevelMarkProps> = ({
	levels,
	isShowLevelName = true,
	indicator = 'dot',
	classNames = '',
}) => {
	const sorted = sortLevels(levels)
	if (sorted.length === 0) return null

	const lowest = sorted[0]
	const isRange = sorted.length > 1
	const levelName = LANGUAGE_LEVEL[lowest as LANGUAGE_LEVEL_KEY]

	return (
		<span className={`inline-flex items-center gap-x-1.5 whitespace-nowrap ${classNames}`}>
			{indicator === 'bars' ? (
				<LevelBars level={lowest} classNames="mr-1" />
			) : (
				<LevelDot level={lowest} />
			)}
			<span className={`font-semibold ${BAND_TEXT_CLASS_NAMES[getLevelBand(lowest)]}`}>
				{lowest}
				{isRange && '+'}
			</span>
			{isShowLevelName && levelName && <span className="text-tr-soft">{levelName}</span>}
		</span>
	)
}

export default LevelMark
