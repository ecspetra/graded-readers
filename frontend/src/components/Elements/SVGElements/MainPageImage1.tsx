import mainPageImage1AnimatedPart1 from '../../../assets/main-page-image-1-animated-part-1.svg'
import mainPageImage1AnimatedPart2 from '../../../assets/main-page-image-1-animated-part-2.svg'
import mainPageImage1LightAnimatedPart3 from '../../../assets/main-page-image-1-light-animated-part-3.svg'
import mainPageImage1Light from '../../../assets/main-page-image-1-light.svg'

const MainPageImage1 = () => {

	return (
		<div className="relative w-[580px] h-[480px]">
			<>
					<img
						src={mainPageImage1Light}
						alt="main-page-image"
						className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={mainPageImage1AnimatedPart1}
						alt="main-page-image"
						className="top-[52%] left-[86%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={mainPageImage1AnimatedPart2}
						alt="main-page-image"
						className="top-[20.5%] left-[28%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={mainPageImage1LightAnimatedPart3}
						alt="main-page-image"
						className="top-[64.5%] left-[29%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
				</>
		</div>
	)
}

export default MainPageImage1
