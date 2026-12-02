import { cn } from '../../../lib/cn'
import Loader from './Loader'

interface PageLoaderProps {
	isCentered?: boolean
	className?: string
}

const PageLoader = ({ isCentered = false, className }: PageLoaderProps) => (
	<Loader
		className={cn(
			isCentered ? 'absolute inset-0 m-auto' : 'flex-1 self-stretch min-h-40',
			className,
		)}
	/>
)

export default PageLoader
