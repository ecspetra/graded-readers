import Button from '../../Elements/Button/Button'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import DeleteIcon from '../../Elements/SVGElements/DeleteIcon'
import IconTile from '../../Elements/SVGElements/IconTile'
import TickIcon from '../../Elements/SVGElements/TickIcon'

interface SelectedBookProps {
	title: string
	onRemove?: () => void
}

const SelectedBook = ({ title, onRemove }: SelectedBookProps) => (
	<div className="relative flex flex-col justify-center items-center bg-subtle p-4 rounded-xl">
		<span className="relative mb-4">
			<IconTile icon={<BooksFinishedIcon />} iconColor="var(--palette-sunset-glow)" size="large" />
			<span className="-bottom-3 left-1/2 absolute flex justify-center items-center bg-solid rounded-full size-5 -translate-x-1/2">
				<TickIcon className="size-3" color="var(--on-solid)" />
			</span>
		</span>
		<span className="px-10 font-medium text-ink-muted text-sm text-center break-words">
			{title}
		</span>
		{onRemove && (
			<Button
				variant="transparent"
				size="small"
				icon={<DeleteIcon color="var(--ink-muted)" />}
				onClick={onRemove}
				className="top-2 right-2 absolute"
				aria-label="Remove the uploaded book"
			/>
		)}
	</div>
)

export default SelectedBook
