import lampLight from '../../../assets/lamp-light.svg'
import mainPageImage1AnimatedPart1 from '../../../assets/main-page-image-1-animated-part-1.svg'
import mainPageImage1AnimatedPart2 from '../../../assets/main-page-image-1-animated-part-2.svg'
import mainPageImage1DarkAnimatedPart3 from '../../../assets/main-page-image-1-dark-animated-part-3.svg'
import mainPageImage1Dark from '../../../assets/main-page-image-1-dark.svg'
import mainPageImage1LightAnimatedPart3 from '../../../assets/main-page-image-1-light-animated-part-3.svg'
import mainPageImage1Light from '../../../assets/main-page-image-1-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'
import RadialGradientCircle from './RadialGradientCircle'

const MainPageImage1 = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<div className="relative w-[580px] h-[480px]">
			{isLightTheme ? (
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
			) : (
				<>
					<RadialGradientCircle
						color="var(--color-royal-lilac)"
						className="top-[27%] right-auto bottom-auto left-[40%] -z-[10] absolute opacity-60 -translate-x-1/2 -translate-y-1/2"
					/>
					<RadialGradientCircle
						color="var(--color-sunset-glow)"
						className="top-[35%] right-auto bottom-auto left-[35%] -z-[10] absolute opacity-50 scale-[0.6] -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={mainPageImage1Dark}
						alt="main-page-image"
						className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={mainPageImage1AnimatedPart1}
						alt="main-page-image"
						className="top-[52%] left-[91%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={mainPageImage1AnimatedPart2}
						alt="main-page-image"
						className="top-[20.5%] left-[35.5%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={mainPageImage1DarkAnimatedPart3}
						alt="main-page-image"
						className="top-[64.5%] left-[32%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={lampLight}
						alt="main-page-image"
						width={250}
						className="top-[32%] left-[81%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
				</>
			)}
		</div>
	)
}

export default MainPageImage1
