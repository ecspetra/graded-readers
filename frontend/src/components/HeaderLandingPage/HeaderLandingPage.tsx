import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import Button from '../Elements/Button/Button'
import LogoImage from '../Elements/SVGElements/LogoImage'
import ThemeSwitcher from '../Elements/ThemeSwitcher/ThemeSwitcher'

const CENTER_LINKS = [
	{ label: 'Library', href: ROUTES.LIBRARY, isRoute: true },
	{ label: 'How it works', href: '#how-it-works', isRoute: false },
	{ label: 'Pricing', href: '#pricing', isRoute: false },
]

const HeaderLandingPage = () => {
	const navigate = useNavigate()
	const [isTopScrollPosition, setIsTopScrollPosition] = useState(true)

	useEffect(() => {
		let ticking = false
		const handleScroll = () => {
			if (ticking) return
			ticking = true
			requestAnimationFrame(() => {
				setIsTopScrollPosition(window.scrollY <= 8)
				ticking = false
			})
		}
		window.addEventListener('scroll', handleScroll)
		return () => window.removeEventListener('scroll', handleScroll)
	}, [])

	return (
		<header
			className={`w-full fixed top-0 left-0 z-[var(--z-sticky)] transition-all duration-300 border-b ${
				isTopScrollPosition
					? 'bg-transparent border-transparent'
					: 'bg-raised/90 backdrop-blur-xl border-line-tint shadow-sm'
			}`}
		>
			<div className="items-center gap-4 grid grid-cols-[1fr_auto_1fr] mx-auto px-8 max-w-7xl h-14">
				<Link to={ROUTES.HOME} className="justify-self-start">
					<LogoImage />
				</Link>

				<nav className="hidden lg:flex justify-self-center items-center gap-7">
					{CENTER_LINKS.map((link) =>
						link.isRoute ? (
							<Link
								key={link.label}
								to={link.href}
								className="font-semibold text-ink-muted hover:text-accent text-sm whitespace-nowrap transition-colors"
							>
								{link.label}
							</Link>
						) : (
							<a
								key={link.label}
								href={link.href}
								className="font-semibold text-ink-muted hover:text-accent text-sm whitespace-nowrap transition-colors"
							>
								{link.label}
							</a>
						),
					)}
				</nav>

				<div className="flex justify-self-end items-center gap-5">
					<ThemeSwitcher isSimpleIcon={true} />
					<Link
						to={ROUTES.AUTH}
						className="hidden sm:inline font-semibold text-ink-muted hover:text-accent text-sm whitespace-nowrap transition-colors"
					>
						Log in
					</Link>
					<Button
						buttonType="primary"
						buttonSize="small"
						onClick={() => navigate(ROUTES.ADD_BOOK)}
						classNames="whitespace-nowrap"
					>
						Convert a book
					</Button>
				</div>
			</div>
		</header>
	)
}

export default HeaderLandingPage
