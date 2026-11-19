import React, { type ReactNode } from 'react'
import FileIcon from '../SVGElements/FileIcon'
import GlobeIcon from '../SVGElements/GlobeIcon'
import MagicIcon from '../SVGElements/MagicIcon'

interface LabelProps {
	labelType: 'language' | 'genre' | 'conversionLevel' | 'file' | 'bookLevelBadge'
	children: ReactNode
	classNames?: string
	iconClassNames?: string
}

const Label: React.FC<LabelProps> = ({
	labelType = 'genre',
	children,
	classNames = '',
	iconClassNames,
}) => {
	const getLabelIcon = () => {
		switch (labelType) {
			case 'language':
				return <GlobeIcon classNames="size-3" />
			case 'conversionLevel':
				return (
					<MagicIcon
						useGradient
						isFilled
						gradientColorOne="var(--palette-light-blue)"
						gradientColorTwo="var(--palette-light-blue)"
						gradientColorThree="var(--accent)"
						classNames="size-4 mr-1"
					/>
				)
			case 'genre':
				return null
			case 'file':
				return <FileIcon classNames="size-4" color="var(--accent)" />
			case 'bookLevelBadge':
				return (
					<MagicIcon
						isFilled
						classNames={iconClassNames ?? 'mr-1 flex-none text-accent size-4'}
					/>
				)
		}
	}

	const getLabelClassNames = () => {
		switch (labelType) {
			case 'language':
				return 'bg-subtle text-ink-muted text-xs px-2 py-1 rounded-full'
			case 'conversionLevel':
				return 'bg-gradient-to-tr from-light-blue/10 via-accent/10 to-sunset-glow/10 font-extrabold text-sm px-3 py-1 rounded-full'
			case 'genre':
				return 'bg-accent/10 text-accent text-sm px-3 py-1 rounded-full'
			case 'file':
				return 'bg-subtle border border-line text-ink text-xs px-2 py-1 rounded-full'
			case 'bookLevelBadge':
				return ''
		}
	}

	return (
		<span
			className={`flex-none inline-flex justify-start items-center gap-1 break-all text-wrap font-bold ${getLabelClassNames()} ${classNames}`}
		>
			{getLabelIcon()}
			{labelType === 'conversionLevel' ? (
				<span className="bg-clip-text bg-gradient-to-tr from-light-blue via-accent to-blush-pink text-transparent">
					{children}
				</span>
			) : (
				children
			)}
		</span>
	)
}

export default Label
