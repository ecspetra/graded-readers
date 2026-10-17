import { useThemeContext } from '../../../context/ThemeContext'
import bgShapeLight from '../../../assets/bg-shape-test.svg'
import bgShapeDark from '../../../assets/bg-shape-1-dark.svg'

const BackgroundShape2 = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? bgShapeLight : bgShapeDark}
			alt="background-shape"
			className={`absolute h-[880px] top-1/2 right-1/2 -translate-x-1/2 -translate-y-1/2 z-10 ${!isLightTheme && 'opacity-40'}`}
		/>
	)
}

export default BackgroundShape2
