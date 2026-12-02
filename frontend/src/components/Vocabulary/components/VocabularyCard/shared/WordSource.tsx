import { getLanguageName } from '../../../../../handlers/languageHandlers'
import { cn } from '../../../../../lib/cn'
import Label from '../../../../Elements/Label/Label'
import MyBooksIcon from '../../../../Elements/SVGElements/MyBooksIcon'

interface WordSourceProps {
	language: string
	bookName: string
	isStacked?: boolean
	className?: string
}

const WordSource = ({ language, bookName, isStacked = false, className }: WordSourceProps) => (
	<div
		className={cn(
			'flex gap-x-4 gap-y-2 pt-4 border-line border-t text-sm',
			isStacked ? 'flex-col items-start' : 'flex-wrap items-center',
			className,
		)}
	>
		{language && <Label labelType="language">{getLanguageName(language)}</Label>}
		{bookName && (
			<span className="flex items-center gap-2 min-w-0 font-semibold text-ink">
				<MyBooksIcon className="flex-none size-4 text-ink-muted" />
				<span className="min-w-0 break-words">{bookName}</span>
			</span>
		)}
	</div>
)

export default WordSource
