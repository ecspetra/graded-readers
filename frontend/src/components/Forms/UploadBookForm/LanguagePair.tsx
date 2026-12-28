import { CONVERTIBLE_LANGUAGE_CODES, getLanguageName } from '../../../handlers/languageHandlers'
import FieldLabel from '../../Elements/FieldLabel/FieldLabel'
import LanguageSelect from '../../Elements/LanguageSelect/LanguageSelect'
import LanguageIcon from '../../Elements/SVGElements/LanguageIcon'

interface LanguagePairProps {
	sourceLanguage: string
	targetLanguage: string
	onTargetChange: (language: string) => void
}

const LanguagePair = ({ sourceLanguage, targetLanguage, onTargetChange }: LanguagePairProps) => (
	<div className="relative flex sm:flex-row flex-col justify-between sm:items-center gap-4 sm:gap-8 mb-7 p-4 border border-line rounded-2xl w-full">
		<div className="flex flex-col w-full min-w-0">
			<FieldLabel icon={<LanguageIcon className="size-5" />} className="mb-1">
				Source Language
			</FieldLabel>
			<div className="flex flex-wrap items-center gap-x-1 min-h-10">
				<span className="font-semibold">{getLanguageName(sourceLanguage)}</span>
				<span className="text-ink-muted text-sm">(Detected automatically)</span>
			</div>
		</div>
		<span
			aria-hidden="true"
			className="max-sm:hidden top-1/2 left-1/2 absolute bg-line w-px h-full -translate-x-1/2 -translate-y-1/2"
		/>
		<LanguageSelect
			languages={CONVERTIBLE_LANGUAGE_CODES}
			value={targetLanguage}
			onChange={onTargetChange}
			label="Target Language"
			labelIcon={<LanguageIcon className="size-5" />}
			allowClear={false}
		/>
	</div>
)

export default LanguagePair
