import * as Popover from '@radix-ui/react-popover'
import Button from '../Button/Button'
import MinusIcon from '../SVGElements/MinusIcon'
import PlusIcon from '../SVGElements/PlusIcon'
import SettingsIcon from '../SVGElements/SettingsIcon'

const FONT_SIZES = [14, 16, 18, 20, 22, 24, 26]

interface ReaderSettingsPopoverProps {
	fontSize: number
	onFontSizeChange: (size: number) => void
}

const ReaderSettingsPopover = ({ fontSize, onFontSizeChange }: ReaderSettingsPopoverProps) => {
	const currentFontIndex = FONT_SIZES.indexOf(fontSize)
	const smallerFontSize = FONT_SIZES[currentFontIndex - 1]
	const largerFontSize = FONT_SIZES[currentFontIndex + 1]

	return (
		<Popover.Root>
			<Popover.Trigger asChild>
				<Button buttonType="neutral" buttonIcon={<SettingsIcon />} />
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Content
					side="top"
					align="end"
					sideOffset={10}
					className="z-30 p-4 rounded-2xl w-64 data-[state=open]:animate-fadeIn card"
				>
					<span className="block mb-2 font-extrabold text-ink-muted text-xs uppercase tracking-wider">
						Font size
					</span>
					<div className="flex justify-between items-center">
						<Button
							buttonType="transparent"
							buttonIcon={<MinusIcon />}
							onClick={() => {
								if (smallerFontSize !== undefined) onFontSizeChange(smallerFontSize)
							}}
							isDisabled={smallerFontSize === undefined}
						/>

						<span className="font-semibold text-sm">{fontSize}px</span>
						<Button
							buttonType="transparent"
							buttonIcon={<PlusIcon />}
							onClick={() => {
								if (largerFontSize !== undefined) onFontSizeChange(largerFontSize)
							}}
							isDisabled={largerFontSize === undefined}
						/>
					</div>
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default ReaderSettingsPopover
