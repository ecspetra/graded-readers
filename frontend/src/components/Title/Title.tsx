import type { ElementType, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type TitleType = 'h1' | 'h2' | 'h3' | 'h4' | 'h5'

interface TitleProps {
	children: ReactNode
	titleType: TitleType
	as?: ElementType
	id?: string
	className?: string
}

const TITLE_CLASS_NAMES: Record<TitleType, string> = {
	h1: 'mb-6 font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-tight',
	h2: 'mb-6 font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight',
	h3: 'font-bold text-2xl sm:text-3xl leading-tight',
	h4: 'font-bold text-xl sm:text-2xl leading-snug',
	h5: 'font-bold text-lg leading-normal',
}

const Title = ({ children, titleType, as, id, className }: TitleProps) => {
	const Component = as ?? titleType
	return (
		<Component id={id} className={cn('text-ink', TITLE_CLASS_NAMES[titleType], className)}>
			{children}
		</Component>
	)
}

export default Title
