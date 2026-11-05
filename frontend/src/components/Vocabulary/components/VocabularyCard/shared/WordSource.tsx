import React from 'react'
import { getLanguageName } from '../../../../../handlers/languageHandlers'
import Label from '../../../../Elements/Label/Label'
import MyBooksIcon from '../../../../Elements/SVGElements/MyBooksIcon'

interface WordSourceProps {
	language: string
	bookName: string
	// В узких карточках сетки язык и книга всегда в две строки, чтобы футеры в ряду совпадали
	isStacked?: boolean
	classNames?: string
}

const WordSource: React.FC<WordSourceProps> = ({
	language,
	bookName,
	isStacked = false,
	classNames = '',
}) => (
	<div
		className={`flex gap-x-4 gap-y-2 pt-4 border-line border-t text-sm ${isStacked ? 'flex-col items-start' : 'flex-wrap items-center'} ${classNames}`}
	>
		<Label labelType="language">{getLanguageName(language, [language])}</Label>
		<span className="flex items-center gap-2 min-w-0 font-semibold text-ink">
			<MyBooksIcon classNames="flex-none size-4 text-ink-muted" />
			{bookName}
		</span>
	</div>
)

export default WordSource
