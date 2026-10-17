import { useMemo } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { useIsScrolledPastTop } from '../../hooks/useIsScrolledPastTop'
import Button from '../Elements/Button/Button'
import Dropdown from '../Elements/Dropdown/Dropdown'
import NotificationsPopover from '../Elements/NotificationsPopover/NotificationsPopover'
import Loader from '../Elements/SVGElements/Loader'
import MagicIcon from '../Elements/SVGElements/MagicIcon'
import UserIcon from '../Elements/UserIcon/UserIcon'
import {
	doesPathMatchRoute,
	getActiveSectionTitle,
	getExampleBookById,
	getRouteParamId,
} from './Header.utils'
import { useUserMenuItems } from './useUserMenuItems'

const FIXED_HEADER_ROUTES = [
	ROUTES.HOME,
	ROUTES.LIBRARY,
	ROUTES.VOCABULARY,
	ROUTES.PROFILE,
	ROUTES.BOOK_PAGE,
	ROUTES.READER_PAGE,
]

interface DefaultHeaderProps {
	sidebarWidth: number
}

const DefaultHeader: React.FC<DefaultHeaderProps> = ({ sidebarWidth }) => {
	const { isLoading, user, isProSubscribed, logout } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()
	const [searchParams] = useSearchParams()
	const isScrolled = useIsScrolledPastTop()

	const isHeaderFixed = FIXED_HEADER_ROUTES.some((route) =>
		doesPathMatchRoute(location.pathname, route),
	)
	const isHeaderBackgroundActive = isHeaderFixed && isScrolled

	const bookPageId = getRouteParamId(location.pathname, ROUTES.BOOK_PAGE)
	const bookPageText = getExampleBookById(bookPageId)

	const activeSectionTitle = useMemo(
		() =>
			getActiveSectionTitle({
				pathname: location.pathname,
				libraryListParam: searchParams.get('list'),
				bookPageTitle: bookPageText?.title,
			}),
		[location.pathname, searchParams, bookPageText],
	)

	const menuItems = useUserMenuItems({ user, isProSubscribed, logout })

	const headerPositionClassNames = isHeaderFixed ? 'fixed top-4 right-4' : 'absolute right-4 mt-4'
	const headerBackgroundClassNames = isHeaderBackgroundActive
		? 'card card--top-mask'
		: 'bg-transparent'

	return (
		<header
			className={`flex justify-between items-center px-6 h-[70px] border border-transparent rounded-[1.5rem] ${headerPositionClassNames} ${headerBackgroundClassNames}`}
			style={{ width: `calc(100% - ${sidebarWidth}px - 48px)`, zIndex: 30 }}
		>
			<span
				className={`font-headline font-bold text-text_primary_color text-lg truncate transition-opacity duration-300 ${
					isHeaderBackgroundActive && activeSectionTitle ? 'opacity-100' : 'opacity-0'
				}`}
			>
				{activeSectionTitle}
			</span>
			<div className="flex justify-end items-center gap-4 h-full">
				<Button
					buttonType="primary"
					buttonSize="regular"
					buttonIcon={<MagicIcon classNames="size-6" />}
					onClick={() => navigate(ROUTES.ADD_BOOK)}
				>
					Convert book
				</Button>
				{isLoading ? (
					<Loader classNames="size-[32px]" isSmallLoader />
				) : user ? (
					<>
						<NotificationsPopover />
						<Dropdown
							trigger={
								<UserIcon classNames="cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-offset-2 focus-visible:ring-[rgba(var(--color-royal-lilac),0.5)] duration-300" />
							}
							items={menuItems}
							sideOffset={6}
							dropdownClassNames="p-6 min-w-[280px] !mt-5"
						/>
					</>
				) : (
					<Link to={ROUTES.AUTH}>Log in</Link>
				)}
			</div>
		</header>
	)
}

export default DefaultHeader
