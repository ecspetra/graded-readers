import * as Switch from '@radix-ui/react-switch'
import { useThemeContext } from '../../../context/ThemeContext'
import MoonIcon from '../SVGElements/MoonIcon'
import SunIcon from '../SVGElements/SunIcon'
import Tooltip from '../Tooltip/Tooltip'

interface ThemeSwitcherProps {
	isSimpleIcon?: boolean
	classNames?: string
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ isSimpleIcon = false, classNames = '' }) => {
	const { isLightTheme, toggleTheme } = useThemeContext()

	const switcher = (
		<Switch.Root
			id="theme-switcher"
			checked={!isLightTheme}
			onCheckedChange={toggleTheme}
			className={`${isLightTheme ? 'bg-light_gray' : 'bg-slate_black'} relative inline-flex h-7 w-11 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
		>
			<Switch.Thumb
				className={`flex h-7 w-5 items-center justify-center rounded-full bg-transparent transition-transform duration-300 ${isLightTheme ? 'translate-x-5' : 'translate-x-1'}`}
			>
				{isLightTheme ? (
					<SunIcon color="rgb(var(--color-royal-lilac))" classNames="size-4" />
				) : (
					<MoonIcon classNames="size-4" />
				)}
			</Switch.Thumb>
		</Switch.Root>
	)

	return (
		<>
			{isSimpleIcon ? (
				<Tooltip content="Change theme color" side="bottom">
					{switcher}
				</Tooltip>
			) : (
				<div className={`flex justify-between items-center w-full ${classNames}`}>
					<label
						htmlFor="theme-switcher"
						className="font-bold text-text_secondary_color cursor-pointer"
					>
						Light mode
					</label>
					{switcher}
				</div>
			)}
		</>
	)
}

export default ThemeSwitcher
