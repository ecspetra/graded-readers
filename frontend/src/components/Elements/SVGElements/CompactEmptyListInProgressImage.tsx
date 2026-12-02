import { cn } from '../../../lib/cn'
import compactEmptyListInProgressLight from '../../../assets/compact-empty-list-in-progress-image-light.svg'

interface CompactEmptyListInProgressImageProps {
	className?: string
}

const CompactEmptyListInProgressImage = ({
	className = '',
}: CompactEmptyListInProgressImageProps) => {
	return (
		<img
			src={compactEmptyListInProgressLight}
			alt="compact-empty-list-in-progress-image"
			className={cn('block', className)}
		/>
	)
}

export default CompactEmptyListInProgressImage
