import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import basicBookCover from '../../../assets/basic-book-cover.svg'
import emptyBookImage from '../../../assets/empty-book-image.svg'
import { useThemeContext } from '../../../context/ThemeContext'
import Loader from '../SVGElements/Loader'

interface BookCoverProps {
	src?: string
	classNames?: string
}

const BookCover: React.FC<BookCoverProps> = ({ src, classNames = '' }) => {
	const { isLightTheme } = useThemeContext()
	const [isLoading, setIsLoading] = useState(true)
	const [hasError, setHasError] = useState(false)
	const [imgSrc, setImgSrc] = useState(src || basicBookCover)
	const imgRef = useRef<HTMLImageElement>(null)

	useEffect(() => {
		if (!src) {
			setHasError(true)
			setImgSrc(basicBookCover)
			setIsLoading(false)
		} else {
			setHasError(false)
			setIsLoading(true)
			setImgSrc(src)
		}
	}, [src])

	const handleLoad = () => {
		setIsLoading(false)
	}

	const handleError = () => {
		setHasError(true)
		setIsLoading(false)
		setImgSrc(basicBookCover)
	}

	useLayoutEffect(() => {
		if (!imgRef.current || !imgRef.current.complete) return

		if (imgRef.current.naturalWidth > 0) {
			handleLoad()
		} else {
			handleError()
		}
	}, [imgSrc])

	return (
		<span
			className={`relative flex flex-none items-center justify-center overflow-hidden ${classNames}`}
		>
			<img
				src={emptyBookImage}
				alt=""
				className={`${isLightTheme ? 'bg-mist_gray' : 'bg-iron_gray'}`}
			/>
			{hasError && !isLoading && (
				<img
					src={basicBookCover}
					alt="book cover"
					className="top-1/2 left-1/2 absolute w-[48px] -translate-x-1/2 -translate-y-1/2"
				/>
			)}
			{isLoading && <Loader classNames="absolute" />}
			{!hasError && (
				<img
					ref={imgRef}
					key={imgSrc}
					src={imgSrc}
					alt="book cover"
					onLoad={handleLoad}
					onError={handleError}
					className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full transition-opacity duration-300 object-cover ${
						isLoading ? 'opacity-0' : 'opacity-100'
					}`}
				/>
			)}
		</span>
	)
}

export default BookCover
