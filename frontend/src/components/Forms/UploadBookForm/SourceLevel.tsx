import { getLevelLabel } from '../../../config/languageLevelFilters'
import { type BookLevelStatus, MIN_WORDS_FOR_LEVEL } from '../../../hooks/useBookLevel'
import Title from '../../Title/Title'

interface SourceLevelProps {
	level: string
	status: BookLevelStatus
}

const UNKNOWN_LEVEL_TEXT: Record<Exclude<BookLevelStatus, 'detected'>, string> = {
	detecting: 'Detecting…',
	'too-short': `Not enough text (${MIN_WORDS_FOR_LEVEL}+ words needed)`,
	failed: 'Not detected',
}

const SourceLevel = ({ level, status }: SourceLevelProps) => (
	<div className="flex flex-wrap justify-center items-center gap-2 mb-5 text-center">
		<Title titleType="h4" as="h3" className="mb-0">
			Source level
		</Title>
		<span className="bg-solid px-3 py-1 rounded-full font-extrabold text-on-solid text-sm">
			{status === 'detected' ? getLevelLabel(level) : UNKNOWN_LEVEL_TEXT[status]}
		</span>
	</div>
)

export default SourceLevel
