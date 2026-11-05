import React, { type ReactNode } from 'react'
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
	const getTagClassNames = () => {
		switch (tagType) {
			case 'genreTag':
				return `bg-accent/10 text-accent border-transparent`
			case 'filterTag':
				return 'bg-slate-blue/10 text-ink-muted border-slate-blue/13'
			// case 'wordTag':
			// 	return 'bg-sunset-glow/10 border-sunset-glow/50'
			case 'vocabularyTag':
				return `border-line bg-slate-blue/10`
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
