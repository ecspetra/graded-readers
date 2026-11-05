import * as Switch from '@radix-ui/react-switch'
import SunIcon from '../SVGElements/SunIcon'
import Tooltip from '../Tooltip/Tooltip'

interface ThemeSwitcherProps {
	isSimpleIcon?: boolean
	classNames?: string
}

// Тёмной темы нет: переключатель только визуальный и всегда в светлом положении
const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ isSimpleIcon = false, classNames = '' }) => {
	const switcher = (
		<Switch.Root
			id="theme-switcher"
			checked={false}
			className="bg-subtle relative inline-flex h-7 w-11 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
		>
			<Switch.Thumb className="flex h-7 w-5 items-center justify-center rounded-full bg-transparent transition-transform duration-300 translate-x-5">
				<SunIcon color="var(--accent)" classNames="size-4" />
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
						className="font-bold text-ink-muted cursor-pointer"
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
