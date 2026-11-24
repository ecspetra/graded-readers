import { useLayoutContext } from '../../context/LayoutContext'
import Button from '../Elements/Button/Button'
import CollapseIcon from '../Elements/SVGElements/CollapseIcon'

const MobileMenuButton = () => {
	const { setIsMobileMenuOpen } = useLayoutContext()

	return (
		<Button
			buttonType="neutral"
			buttonSize="small"
			buttonIcon={<CollapseIcon classNames="size-5" />}
			onClick={() => setIsMobileMenuOpen(true)}
			classNames="lg:hidden flex-none"
			aria-label="Open menu"
		/>
	)
}

export default MobileMenuButton
