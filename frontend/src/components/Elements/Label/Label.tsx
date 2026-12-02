import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'
import FileIcon from '../SVGElements/FileIcon'
import GlobeIcon from '../SVGElements/GlobeIcon'
import MagicIcon from '../SVGElements/MagicIcon'

export type LabelType = 'language' | 'genre' | 'conversionLevel' | 'file' | 'bookLevelBadge'

interface LabelProps {
	labelType: LabelType
	children: ReactNode
	className?: string
	iconClassName?: string
}

const LABEL_CLASS_NAMES: Record<LabelType, string> = {
	language: 'bg-subtle text-ink-muted text-xs px-2 py-1 rounded-full',
	conversionLevel:
		'bg-gradient-to-tr from-light-blue/10 via-accent/10 to-sunset-glow/10 font-extrabold text-sm px-3 py-1 rounded-full',
	genre: 'bg-accent/10 text-accent text-sm px-3 py-1 rounded-full',
	file: 'bg-subtle border border-line text-ink text-xs px-2 py-1 rounded-full',
	bookLevelBadge: '',
}

const renderLabelIcon = (labelType: LabelType, iconClassName?: string) => {
	switch (labelType) {
		case 'language':
			return <GlobeIcon className="size-3" />
		case 'conversionLevel':
			return (
				<MagicIcon
					useGradient
					isFilled
					gradientColorOne="var(--palette-light-blue)"
					gradientColorTwo="var(--palette-light-blue)"
					gradientColorThree="var(--accent)"
					className="mr-1 size-4"
				/>
			)
		case 'file':
			return <FileIcon className="size-4" color="var(--accent)" />
		case 'bookLevelBadge':
			return (
				<MagicIcon isFilled className={cn('flex-none mr-1 size-4 text-accent', iconClassName)} />
			)
		case 'genre':
			return null
	}
}

const Label = ({ labelType, children, className, iconClassName }: LabelProps) => (
	<span
		className={cn(
			'inline-flex flex-none justify-start items-center gap-1 font-bold break-all text-wrap',
			LABEL_CLASS_NAMES[labelType],
			className,
		)}
	>
		{renderLabelIcon(labelType, iconClassName)}
		{labelType === 'conversionLevel' ? (
			<span className="bg-clip-text bg-gradient-to-tr from-light-blue via-accent to-blush-pink text-transparent">
				{children}
			</span>
		) : (
			children
		)}
	</span>
)

export default Label
