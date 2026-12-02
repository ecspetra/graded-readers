import { FONT_SIZES, type FontSize } from '../../../config/reader'
import Button from '../Button/Button'
import CustomPopover from '../CustomPopover/CustomPopover'
import MinusIcon from '../SVGElements/MinusIcon'
import PlusIcon from '../SVGElements/PlusIcon'
import SettingsIcon from '../SVGElements/SettingsIcon'
import Overline from '../Overline/Overline'

interface ReaderSettingsPopoverProps {
	fontSize: FontSize
	onFontSizeChange: (size: FontSize) => void
}

const ReaderSettingsPopover = ({ fontSize, onFontSizeChange }: ReaderSettingsPopoverProps) => {
	const index = FONT_SIZES.indexOf(fontSize)
	const smaller = FONT_SIZES[index - 1]
	const larger = FONT_SIZES[index + 1]

	return (
		<CustomPopover
			side="top"
			align="end"
			sideOffset={10}
			contentClassName="p-4 rounded-2xl w-64 card"
			trigger={<Button variant="neutral" icon={<SettingsIcon />} aria-label="Reading settings" />}
			content={
				<>
					<Overline className="mb-2">Font size</Overline>
					<div className="flex justify-between items-center">
						<Button
							variant="transparent"
							icon={<MinusIcon />}
							aria-label="Decrease font size"
							disabled={smaller === undefined}
							onClick={() => smaller !== undefined && onFontSizeChange(smaller)}
						/>
						<span className="font-semibold text-sm tabular-nums" aria-live="polite">
							{fontSize}px
						</span>
						<Button
							variant="transparent"
							icon={<PlusIcon />}
							aria-label="Increase font size"
							disabled={larger === undefined}
							onClick={() => larger !== undefined && onFontSizeChange(larger)}
						/>
					</div>
				</>
			}
		/>
	)
}

export default ReaderSettingsPopover
