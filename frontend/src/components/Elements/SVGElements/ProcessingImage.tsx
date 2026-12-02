import processingImageAnimatedPart1 from '../../../assets/processing-image-animated-part-1.svg'
import processingImageAnimatedPart2 from '../../../assets/processing-image-animated-part-2.svg'
import processingImageAnimatedPart3 from '../../../assets/processing-image-animated-part-3.svg'
import processingImageBook from '../../../assets/processing-image-book.svg'
import processingImageLightAnimatedPart4 from '../../../assets/processing-image-light-animated-part-4.svg'
import processingImageLight from '../../../assets/processing-image-light.svg'
import { cn } from '../../../lib/cn'

interface ProcessingImageProps {
	className?: string
}

const ProcessingImage = ({ className }: ProcessingImageProps) => (
	<div
		aria-hidden="true"
		className={cn('relative mx-auto my-6 sm:my-10 w-full max-w-[480px] max-h-[380px]', className)}
	>
		<img src={processingImageLight} alt="" className="w-full h-auto" />
		<span className="top-[34%] left-[21%] absolute w-[33%] -translate-x-1/2 -translate-y-1/2">
			<img
				src={processingImageAnimatedPart1}
				alt=""
				className="w-full h-auto animate-tilt transform-3d"
			/>
		</span>
		<span className="top-[37%] left-[23.5%] absolute w-[15%] -translate-x-1/2 -translate-y-1/2">
			<span className="block w-full h-auto animate-tilt transform-3d">
				<img
					src={processingImageAnimatedPart2}
					alt=""
					className="w-full h-auto animate-fade-swap"
				/>
			</span>
		</span>
		<span className="top-[36%] left-[23.5%] absolute w-[22%] -translate-x-1/2 -translate-y-1/2">
			<span className="block animate-tilt transform-3d">
				<img
					src={processingImageAnimatedPart3}
					alt=""
					className="w-full h-auto animate-fade-swap [animation-delay:1s]"
				/>
			</span>
		</span>
		<img
			src={processingImageBook}
			alt=""
			className="top-[23%] left-[63.5%] absolute w-[16%] animate-float-fade"
		/>
		<span className="top-[13%] left-[51.5%] absolute w-[17%] -translate-x-1/2 -translate-y-1/2">
			<img
				src={processingImageLightAnimatedPart4}
				alt=""
				className="absolute w-full h-auto -translate-x-1/2 -translate-y-1/2"
			/>
		</span>
	</div>
)

export default ProcessingImage
