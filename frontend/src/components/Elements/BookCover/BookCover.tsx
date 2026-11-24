import { useLayoutEffect, useRef, useState } from 'react'
import basicBookCover from '../../../assets/basic-book-cover.svg'
import emptyBookImage from '../../../assets/empty-book-image.svg'
import Loader from '../SVGElements/Loader'

interface BookCoverProps {
	src?: string
	classNames?: string
}

type CoverStatus = 'loading' | 'loaded' | 'error'

interface SettledCover {
	src: string
	status: Exclude<CoverStatus, 'loading'>
}

const BookCover = ({ src, classNames = '' }: BookCoverProps) => {
	const [settled, setSettled] = useState<SettledCover | null>(null)
	const imgRef = useRef<HTMLImageElement>(null)

	const status: CoverStatus = !src ? 'error' : settled?.src === src ? settled.status : 'loading'

	useLayoutEffect(() => {
		const img = imgRef.current
		if (!src || !img?.complete) return
		setSettled({ src, status: img.naturalWidth > 0 ? 'loaded' : 'error' })
	}, [src])

	return (
		<span
			className={`relative flex flex-none items-center justify-center overflow-hidden ${classNames}`}
		>
			<img src={emptyBookImage} alt="" className="bg-line" />
			{status === 'error' && (
				<img
					src={basicBookCover}
					alt="book cover"
					className="top-1/2 left-1/2 absolute w-[48px] -translate-x-1/2 -translate-y-1/2"
				/>
			)}
			{status === 'loading' && <Loader classNames="absolute" />}
			{src && status !== 'error' && (
				<img
					ref={imgRef}
					key={src}
					src={src}
					alt="book cover"
					onLoad={() => setSettled({ src, status: 'loaded' })}
					onError={() => setSettled({ src, status: 'error' })}
					className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full transition-opacity duration-300 object-cover ${
						status === 'loading' ? 'opacity-0' : 'opacity-100'
					}`}
				/>
			)}
		</span>
	)
}

export default BookCover
