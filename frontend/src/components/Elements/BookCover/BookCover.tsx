import { useLayoutEffect, useRef, useState } from 'react'
import basicBookCover from '../../../assets/basic-book-cover.svg'
import emptyBookImage from '../../../assets/empty-book-image.svg'
import { cn } from '../../../lib/cn'
import Loader from '../SVGElements/Loader'

interface BookCoverProps {
	src?: string | null
	alt?: string
	className?: string
	imageClassName?: string
}

type CoverStatus = 'loading' | 'loaded' | 'error'

interface SettledCover {
	src: string
	status: Exclude<CoverStatus, 'loading'>
}

const BookCover = ({ src, alt = 'Book cover', className, imageClassName }: BookCoverProps) => {
	const [settled, setSettled] = useState<SettledCover | null>(null)
	const imageRef = useRef<HTMLImageElement>(null)

	const status: CoverStatus = !src ? 'error' : settled?.src === src ? settled.status : 'loading'

	useLayoutEffect(() => {
		const image = imageRef.current
		if (!src || !image?.complete) return
		setSettled({ src, status: image.naturalWidth > 0 ? 'loaded' : 'error' })
	}, [src])

	return (
		<span
			className={cn(
				'relative flex flex-none items-center justify-center overflow-hidden',
				className,
			)}
		>
			<img src={emptyBookImage} alt="" className="bg-line w-full" />
			{status === 'error' && (
				<img
					src={basicBookCover}
					alt=""
					className="top-1/2 left-1/2 absolute w-12 -translate-x-1/2 -translate-y-1/2"
				/>
			)}
			{status === 'loading' && <Loader className="absolute inset-0" />}
			{src && status !== 'error' && (
				<img
					ref={imageRef}
					key={src}
					src={src}
					alt={alt}
					loading="lazy"
					decoding="async"
					onLoad={() => setSettled({ src, status: 'loaded' })}
					onError={() => setSettled({ src, status: 'error' })}
					className={cn(
						'absolute inset-0 size-full object-cover transition-opacity duration-300',
						status === 'loading' ? 'opacity-0' : 'opacity-100',
						imageClassName,
					)}
				/>
			)}
		</span>
	)
}

export default BookCover
