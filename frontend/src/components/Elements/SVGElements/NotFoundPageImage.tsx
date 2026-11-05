import notFoundPageImageLight from '../../../assets/not-found-page-image-light.svg'
import RadialGradientCircle from './RadialGradientCircle'

interface NotFoundPageImageProps {
	classNames?: string
}

const NotFoundPageImage: React.FC<NotFoundPageImageProps> = ({ classNames }) => {

	return (
		<div className={`relative w-[580px] h-[480px] ${classNames}`}>
			<>
					<RadialGradientCircle
						color="#e8b298"
						className="top-[35%] right-auto bottom-auto left-[30%] -z-[10] absolute opacity-50 -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={notFoundPageImageLight}
						alt="not-found-page-image"
						className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
					/>
				</>
		</div>
	)
}

export default NotFoundPageImage
