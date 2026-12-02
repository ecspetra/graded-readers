import { useLayoutContext } from '../../hooks/useLayoutContext'
import Button from '../Elements/Button/Button'
import CollapseIcon from '../Elements/SVGElements/CollapseIcon'

const MobileMenuButton = () => {
	const { isMobileMenuOpen, setIsMobileMenuOpen } = useLayoutContext()

	return (
		<Button
			variant="neutral"
			size="small"
			icon={<CollapseIcon />}
			onClick={() => setIsMobileMenuOpen(true)}
			className="lg:hidden flex-none"
			aria-label="Open menu"
			aria-expanded={isMobileMenuOpen}
			aria-controls="sidebar-menu"
		/>
	)
}

export default MobileMenuButton
