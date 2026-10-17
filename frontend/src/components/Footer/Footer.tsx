import { Link, useLocation } from 'react-router-dom'

const Footer: React.FC = () => {
	const location = useLocation()

	const isShowFooter = location.pathname !== '/reset-password'

	const FOOTER_LINKS = [
		{ label: 'About', to: '/about' },
		{ label: 'Contact', to: '/about' },
		{ label: 'Privacy Policy', to: '/about' },
		{ label: 'Terms of Service', to: '/about' },
	]

	if (!isShowFooter) return null

	return (
		<footer className="relative flex justify-center items-center gap-4 px-4 py-2 w-full h-12">
			{FOOTER_LINKS.map((link) => (
				<Link
					key={link.label}
					to={link.to}
					className="text-text_secondary_color hover:text-royal_lilac text-xs transition-colors"
				>
					{link.label}
				</Link>
			))}
		</footer>
	)
}

export default Footer
