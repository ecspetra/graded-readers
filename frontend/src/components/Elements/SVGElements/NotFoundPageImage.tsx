import notFoundPageImageDark from '../../../assets/not-found-page-image-dark.svg'
import notFoundPageImageLight from '../../../assets/not-found-page-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'
import RadialGradientCircle from './RadialGradientCircle'

interface NotFoundPageImageProps {
	classNames?: string
}

const NotFoundPageImage: React.FC<NotFoundPageImageProps> = ({ classNames }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<div className={`relative w-[580px] h-[480px] ${classNames}`}>
			{isLightTheme ? (
				<>
					<RadialGradientCircle
						color="232, 178, 152"
						className="top-[35%] right-auto bottom-auto left-[30%] -z-[10] absolute opacity-50 -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={notFoundPageImageLight}
						alt="not-found-page-image"
						className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
					/>
				</>
			) : (
				<>
					<RadialGradientCircle
						color="79, 77, 125"
						className="top-[35%] right-auto bottom-auto left-[30%] -z-[10] absolute opacity-80 -translate-x-1/2 -translate-y-1/2"
					/>
					<RadialGradientCircle
						color="115, 62, 99"
						className="top-[50%] right-auto bottom-auto left-[35%] -z-[10] absolute scale-[0.6] -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={notFoundPageImageDark}
						alt="not-found-page-image"
						className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
					/>
				</>
			)}
		</div>
	)
}

export default NotFoundPageImage
