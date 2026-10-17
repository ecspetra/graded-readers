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
						gradientColorOne="rgb(var(--color-light-blue))"
						gradientColorTwo="rgb(var(--color-light-blue))"
						gradientColorThree="rgb(var(--color-royal-lilac))"
						classNames="size-4 mr-1"
					/>
				)
			case 'genre':
				return null
			case 'file':
				return <FileIcon classNames="size-4" color="rgb(var(--color-royal-lilac))" />
			case 'bookLevelBadge':
				return (
					<MagicIcon
						isFilled
						classNames={iconClassNames ?? 'mr-1 flex-none text-royal_lilac size-4'}
					/>
				)
		}
	}

	const getLabelClassNames = () => {
		switch (labelType) {
			case 'language':
				return 'bg-light_gray text-text_secondary_color text-xs px-2 py-1 rounded-full'
			case 'conversionLevel':
				return 'bg-gradient-to-tr from-[rgba(var(--color-light-blue),0.1)] via-[rgba(var(--color-royal-lilac),0.1)] to-[rgba(var(--color-sunset-glow),0.1)] font-extrabold text-sm px-3 py-1 rounded-full'
			case 'genre':
				return 'bg-[rgba(var(--color-royal-lilac),0.1)] text-royal_lilac text-xs px-2 py-1 rounded-full'
			case 'file':
				return 'bg-light_gray border border-mist_gray text-text_primary_color text-xs px-2 py-1 rounded-full'
			case 'bookLevelBadge':
				return ''
		}
	}

	return (
		<span
			className={`inline-flex justify-start items-center gap-1 break-all text-wrap font-bold ${getLabelClassNames()} ${classNames}`}
		>
			{getLabelIcon()}
			{labelType === 'conversionLevel' ? (
				<span className="bg-clip-text bg-gradient-to-tr from-light_blue via-royal_lilac to-blush_pink text-transparent">
					{children}
				</span>
			) : (
				children
			)}
		</span>
	)
}

export default Label
