import { cn } from '../../../lib/cn'
import type { EmptyListConfig } from '../../Books/model/emptyListsConfig'
import Button from '../../Elements/Button/Button'
import Title from '../../Title/Title'

interface EmptyListProps extends EmptyListConfig {
	isCompact?: boolean
	onButtonClick?: () => void
	className?: string
}

const EmptyList = ({
	images,
	title,
	text,
	buttonText,
	isCompact = false,
	onButtonClick,
	className,
}: EmptyListProps) => {
	const Image = images[isCompact ? 'compact' : 'large']

	return (
		<div
			className={cn(
				'flex flex-col flex-1 justify-center items-center py-6 h-full text-center',
				isCompact && 'card p-6',
				className,
			)}
		>
			<Image className="mb-4 max-w-full" />
			<Title titleType="h5" as="h2" className="mb-1">
				{title}
			</Title>
			{text && <p className="font-medium text-ink-muted text-base">{text}</p>}
			{buttonText && onButtonClick && (
				<Button variant="primary" size="small" onClick={onButtonClick} className="mt-4">
					{buttonText}
				</Button>
			)}
		</div>
	)
}

export default EmptyList
