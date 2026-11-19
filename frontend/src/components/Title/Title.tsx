import type { ReactNode } from 'react'
type TitleType = 'h1' | 'h2' | 'h3' | 'h4' | 'h5'

interface TitleProps {
	children: ReactNode
	titleType: TitleType
	classNames?: string
}

const Title = ({ children, titleType, classNames = '' }: TitleProps) => {
	switch (titleType) {
		case 'h1':
			return (
				<h1 className={`text-5xl font-extrabold leading-normal mb-6 text-ink ${classNames}`}>
					{children}
				</h1>
			)
		case 'h2':
			return (
				<h2 className={`text-4xl font-extrabold leading-normal mb-6 text-ink ${classNames}`}>
					{children}
				</h2>
			)
		case 'h3':
			return <h3 className={`text-3xl font-bold text-ink ${classNames}`}>{children}</h3>
		case 'h4':
			return <h4 className={`text-2xl font-bold text-ink ${classNames}`}>{children}</h4>
		case 'h5':
			return (
				<h5 className={`text-lg font-bold leading-normal text-ink ${classNames}`}>{children}</h5>
			)
	}
}

export default Title
