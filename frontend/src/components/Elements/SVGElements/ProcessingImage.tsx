import processingImageAnimatedPart1 from '../../../assets/processing-image-animated-part-1.svg'
import processingImageAnimatedPart2 from '../../../assets/processing-image-animated-part-2.svg'
import processingImageAnimatedPart3 from '../../../assets/processing-image-animated-part-3.svg'
import processingImageBook from '../../../assets/processing-image-book.svg'
import processingImageDarkAnimatedPart4 from '../../../assets/processing-image-dark-animated-part-4.svg'
import processingImageDark from '../../../assets/processing-image-dark.svg'
import processingImageLightAnimatedPart4 from '../../../assets/processing-image-light-animated-part-4.svg'
import processingImageLight from '../../../assets/processing-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'
import RadialGradientCircle from './RadialGradientCircle'

interface ProcessingImageProps {
	classNames?: string
}

const ProcessingImage: React.FC<ProcessingImageProps> = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<div
			className={`relative max-w-[480px] max-h-[380px] w-full h-full mx-auto my-10 ${classNames}`}
		>
			{!isLightTheme && (
				<>
					<RadialGradientCircle
						color="var(--color-royal-lilac)"
						className="top-[40%] right-auto bottom-auto left-[20%] -z-[10] absolute opacity-30 -translate-x-1/2 -translate-y-1/2"
					/>
					<RadialGradientCircle
						color="var(--color-royal-lilac)"
						className="top-[50%] right-auto bottom-auto left-[70%] -z-[10] absolute opacity-30 -translate-x-1/2 -translate-y-1/2"
					/>
					<RadialGradientCircle
						color="var(--color-sunset-glow)"
						className="top-[50%] right-auto bottom-auto left-[80%] -z-[10] absolute opacity-40 scale-[0.6] -translate-x-1/2 -translate-y-1/2"
					/>
				</>
			)}
			<img src={isLightTheme ? processingImageLight : processingImageDark} alt="processing-image" />
			<span className="top-[34%] left-[21%] absolute w-[33%] -translate-x-1/2 -translate-y-1/2">
				<img
					src={processingImageAnimatedPart1}
					alt="processing-image"
					className="w-full h-auto tilt-animation"
				/>
			</span>
			<span className="top-[37%] left-[23.5%] absolute w-[15%] -translate-x-1/2 -translate-y-1/2">
				<span className="w-full h-auto tilt-animation">
					<img
						src={processingImageAnimatedPart2}
						alt="processing-image"
						className="w-full h-auto image-fade-1"
					/>
				</span>
			</span>
			<span className="top-[36%] left-[23.5%] absolute w-[22%] -translate-x-1/2 -translate-y-1/2">
				<span className="tilt-animation">
					<img
						src={processingImageAnimatedPart3}
						alt="processing-image"
						className="w-full h-auto image-fade-2"
					/>
				</span>
			</span>
			<img
				src={processingImageBook}
				width="16%"
				alt="processing-image"
				className="absolute processing-image"
			/>
			<span className="top-[13%] left-[51.5%] absolute w-[17%] -translate-x-1/2 -translate-y-1/2">
				<img
					src={isLightTheme ? processingImageLightAnimatedPart4 : processingImageDarkAnimatedPart4}
					alt="processing-image"
					className="absolute w-full h-auto -translate-x-1/2 -translate-y-1/2"
				/>
			</span>
		</div>
	)
}

export default ProcessingImage
