import authPageImageDarkAnimatedPart1 from '../../../assets/auth-page-image-dark-animated-part-1.svg'
import authPageImageDarkAnimatedPart2 from '../../../assets/auth-page-image-dark-animated-part-2.svg'
import authPageImageDarkAnimatedPart3 from '../../../assets/auth-page-image-dark-animated-part-3.svg'
import authPageImageDark from '../../../assets/auth-page-image-dark.svg'
import authPageImageLight from '../../../assets/auth-page-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'
import RadialGradientCircle from './RadialGradientCircle'

const AuthPageImage = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<div className="relative w-[580px] h-[480px]">
			{isLightTheme ? (
				<>
					<img
						src={authPageImageLight}
						alt="auth-page-image"
						className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={authPageImageDarkAnimatedPart1}
						alt="auth-page-image"
						className="top-[20.5%] left-[73.5%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
				</>
			) : (
				<>
					<RadialGradientCircle
						color="var(--color-royal-lilac)"
						className="top-[25%] right-auto bottom-auto left-[30%] -z-[10] absolute opacity-30 -translate-x-1/2 -translate-y-1/2"
					/>
					<RadialGradientCircle
						color="var(--color-sunset-glow)"
						className="top-[40%] right-auto bottom-auto left-[20%] -z-[10] absolute opacity-50 scale-[0.6] -translate-x-1/2 -translate-y-1/2"
					/>
					<RadialGradientCircle
						color="var(--color-royal-lilac)"
						className="top-[65%] right-auto bottom-auto left-[65%] -z-[10] absolute opacity-30 -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={authPageImageDark}
						alt="auth-page-image"
						className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={authPageImageDarkAnimatedPart1}
						alt="auth-page-image"
						className="top-[20.5%] left-[73.5%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={authPageImageDarkAnimatedPart2}
						alt="auth-page-image"
						className="top-[17%] left-[43.5%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={authPageImageDarkAnimatedPart3}
						alt="auth-page-image"
						className="top-[11%] left-[58%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
				</>
			)}
		</div>
	)
}

export default AuthPageImage
