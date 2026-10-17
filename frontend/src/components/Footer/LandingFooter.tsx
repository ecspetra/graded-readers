import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useThemeContext } from '../../context/ThemeContext'
import LogoImage from '../Elements/SVGElements/LogoImage'

const LandingFooter: React.FC = () => {
	const { isLightTheme } = useThemeContext()

	const links = [
		{ label: 'Library', to: ROUTES.LIBRARY },
		{ label: 'Vocabulary', to: ROUTES.VOCABULARY },
		{ label: 'Privacy policy', to: '/' },
		{ label: 'Terms of service', to: '/' },
	]

	return (
		<footer className={`w-full px-8 pt-16 pb-8 ${isLightTheme ? 'bg-white' : 'bg-slate_black'}`}>
			<div className="mx-auto max-w-7xl">
				<p className="mb-10 max-w-2xl font-headline font-extrabold text-text_primary_color text-[clamp(1.75rem,5vw,3rem)] leading-[1.05] tracking-tight">
					Every book, <span className="text-royal_lilac">at your level.</span>
				</p>

				<div
					className={`flex flex-wrap justify-between items-center gap-6 pt-6 border-t ${isLightTheme ? 'border-[#E8E6F0]' : 'border-iron_gray'}`}
				>
					<Link to={ROUTES.HOME} aria-label="GradedReaders home">
						<LogoImage />
					</Link>

					<nav className="flex flex-wrap items-center gap-x-7 gap-y-2">
						{links.map((l) => (
							<Link
								key={l.label}
								to={l.to}
								className="text-text_secondary_color hover:text-royal_lilac text-sm whitespace-nowrap transition-colors"
							>
								{l.label}
							</Link>
						))}
					</nav>

					<p className="text-text_secondary_color text-sm whitespace-nowrap">
						© {new Date().getFullYear()} GradedReaders
					</p>
				</div>
			</div>
		</footer>
	)
}

export default LandingFooter
