import { useMemo } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { useBookQuery } from '../../hooks/useBookQuery'
import { useIsDesktop } from '../../hooks/useIsDesktop'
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
	getRouteParamId,
} from './Header.utils'
import MobileMenuButton from './MobileMenuButton'
import { useUserMenuItems } from './useUserMenuItems'

const FIXED_HEADER_ROUTES = [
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
	const { isLoading, user, conversionsLeft, logout } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()
	const [searchParams] = useSearchParams()
	const isScrolled = useIsScrolledPastTop()

	const isHeaderFixed = FIXED_HEADER_ROUTES.some((route) =>
		doesPathMatchRoute(location.pathname, route),
	)
	const isHeaderBackgroundActive = isHeaderFixed && isScrolled

	const bookPageId = getRouteParamId(location.pathname, ROUTES.BOOK_PAGE)
	const { data: bookPageBook } = useBookQuery(bookPageId)

	const activeSectionTitle = useMemo(
		() =>
			getActiveSectionTitle({
				pathname: location.pathname,
				libraryListParam: searchParams.get('list'),
				bookPageTitle: bookPageBook?.title,
			}),
		[location.pathname, searchParams, bookPageBook],
	)

	const menuItems = useUserMenuItems({ user, conversionsLeft, logout })

	const isDesktop = useIsDesktop()
	const headerPositionClassNames = isHeaderFixed
		? 'fixed top-2 lg:top-4 right-2 lg:right-4'
		: 'absolute right-2 lg:right-4 mt-2 lg:mt-4'
	// На мобильных фон шапки всегда виден: под ней прокручивается контент на всю ширину
	const headerBackgroundClassNames =
		isHeaderBackgroundActive || (!isDesktop && isHeaderFixed)
			? 'card card--top-mask'
			: 'bg-transparent'
	const headerWidth = isDesktop ? `calc(100% - ${sidebarWidth}px - 48px)` : 'calc(100% - 16px)'

	return (
		<header
			className={`flex justify-between items-center gap-3 px-3 lg:px-6 h-[60px] lg:h-[70px] border border-transparent rounded-[1.5rem] ${headerPositionClassNames} ${headerBackgroundClassNames}`}
			style={{ width: headerWidth, zIndex: 30 }}
		>
			<div className="flex items-center gap-3 min-w-0">
				<MobileMenuButton />
				<span
					className={`font-headline font-bold text-ink text-base lg:text-lg truncate transition-opacity duration-300 ${
						(isHeaderBackgroundActive || !isDesktop) && activeSectionTitle
							? 'opacity-100'
							: 'opacity-0'
					}`}
				>
					{activeSectionTitle}
				</span>
			</div>
			<div className="flex flex-none justify-end items-center gap-2 lg:gap-4 h-full">
				<Button
					buttonType="primary"
					buttonSize={isDesktop ? 'regular' : 'small'}
					buttonIcon={<MagicIcon classNames="size-5 lg:size-6" />}
					onClick={() => navigate(ROUTES.ADD_BOOK)}
					aria-label="Convert book"
				>
					<span className="hidden sm:inline">Convert book</span>
				</Button>
				{isLoading ? (
					<Loader classNames="size-[32px]" isSmallLoader />
				) : user ? (
					<>
						<NotificationsPopover />
						<Dropdown
							trigger={
								<UserIcon classNames="rounded-full cursor-pointer duration-300" />
							}
							items={menuItems}
							sideOffset={6}
							dropdownClassNames="p-6 min-w-[260px] max-w-[calc(100vw-1rem)] !mt-5"
						/>
					</>
				) : (
					<Link to={ROUTES.AUTH} className="font-semibold whitespace-nowrap">
						Log in
					</Link>
				)}
			</div>
		</header>
	)
}

export default DefaultHeader
