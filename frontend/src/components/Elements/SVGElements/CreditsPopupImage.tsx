import creditsPopupImageDark from '../../../assets/credits-popup-image-dark.svg'
import creditsPopupImageLight from '../../../assets/credits-popup-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'
import RadialGradientCircle from './RadialGradientCircle'

const CreditsPopupImage = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<>
			{!isLightTheme && (
				<>
					<RadialGradientCircle
						color="var(--color-sunset-glow)"
						className="top-[37%] right-auto bottom-auto left-[23%] z-0 absolute opacity-30 scale-[0.4] -translate-x-1/2 -translate-y-1/2"
					/>
					<RadialGradientCircle
						color="var(--color-royal-lilac)"
						className="top-[50%] right-auto bottom-auto left-[80%] z-0 absolute opacity-40 scale-[0.4] -translate-x-1/2 -translate-y-1/2"
					/>
				</>
			)}

			<img
				src={isLightTheme ? creditsPopupImageLight : creditsPopupImageDark}
				alt="credits-popup-image"
				className="z-10 mb-6"
			/>
		</>
	)
}

export default CreditsPopupImage
