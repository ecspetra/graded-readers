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

const ReaderSettingsPopover: React.FC<ReaderSettingsPopoverProps> = ({
	fontSize,
	onFontSizeChange,
}) => {
	const currentFontIndex = FONT_SIZES.indexOf(fontSize)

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
					<span className="block mb-2 font-extrabold text-text_secondary_color text-xs uppercase tracking-wider">
						Font size
					</span>
					<div className="flex justify-between items-center">
						<Button
							buttonType="transparent"
							buttonIcon={<MinusIcon />}
							onClick={() =>
								currentFontIndex > 0 && onFontSizeChange(FONT_SIZES[currentFontIndex - 1])
							}
							isDisabled={currentFontIndex === 0}
						></Button>

						<span className="font-semibold text-sm">{fontSize}px</span>
						<Button
							buttonType="transparent"
							buttonIcon={<PlusIcon />}
							onClick={() =>
								currentFontIndex < FONT_SIZES.length - 1 &&
								onFontSizeChange(FONT_SIZES[currentFontIndex + 1])
							}
							isDisabled={currentFontIndex === FONT_SIZES.length - 1}
						></Button>
					</div>
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default ReaderSettingsPopover
