import React, { type ReactNode } from 'react'
import { useThemeContext } from '../../../context/ThemeContext'
import CloseIcon from '../SVGElements/CloseIcon'

interface CustomTagProps {
	tagType: 'genreTag' | 'filterTag' | 'vocabularyTag'
	children: ReactNode
	closable?: boolean
	onClose?: () => void
	classNames?: string
}

const CustomTag: React.FC<CustomTagProps> = ({
	tagType = 'genreTag',
	children,
	closable = false,
	onClose,
	classNames = '',
}) => {
	const { isLightTheme } = useThemeContext()

	const getTagClassNames = () => {
		switch (tagType) {
			// case 'genreTag':
			// 	return `${isLightTheme ? 'bg-[rgb(var(--color-white))] text-royal_lilac border-[rgba(var(--color-royal-lilac),0.2)]' : 'bg-[rgba(var(--color-honey-gold),0)] text-light_orchid border-[rgba(var(--color-light-orchid),0.3)]'}`
			case 'genreTag':
				return `${isLightTheme ? 'bg-[rgba(var(--color-royal-lilac),0.1)] text-royal_lilac border-transparent' : 'bg-[rgba(var(--color-honey-gold),0)] text-light_orchid border-[rgba(var(--color-light-orchid),0.3)]'}`
			case 'filterTag':
				return 'bg-[rgba(var(--color-slate-blue),0.1)] text-slate_blue border-[rgba(var(--color-slate-blue),0.13)]'
			// case 'wordTag':
			// 	return 'bg-[rgba(var(--color-sunset-glow),0.1)] border-[rgba(var(--color-sunset-glow),0.5)]'
			case 'vocabularyTag':
				return `${isLightTheme ? 'border-mist_gray' : 'border-iron_gray'} bg-[rgba(var(--color-slate-blue),0.1)]`
		}
	}

	return (
		<span
			onClick={onClose}
			className={`custom-tag flex h-fit gap-1 break-all border text-wrap m-0 leading-[16px] font-semibold rounded-md text-sm py-1 ${closable ? 'pl-2 pr-1' : 'px-2'} ${getTagClassNames()} ${classNames}`}
		>
			{children}
			{closable && (
				<CloseIcon
					onClick={onClose}
					classNames="size-4 cursor-pointer duration-300 opacity-50 hover:opacity-100"
				/>
			)}
		</span>
	)
}

export default CustomTag
