import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { useBookQuery } from '../../hooks/useBookQuery'
import { useIsDesktop } from '../../hooks/useIsDesktop'
import { useIsScrolledPastTop } from '../../hooks/useIsScrolledPastTop'
import { cn } from '../../lib/cn'
import Button from '../Elements/Button/Button'
import Dropdown from '../Elements/Dropdown/Dropdown'
import NotificationsPopover from '../Elements/NotificationsPopover/NotificationsPopover'
import Loader from '../Elements/SVGElements/Loader'
import MagicIcon from '../Elements/SVGElements/MagicIcon'
import { UserIconButton } from '../Elements/UserIcon/UserAvatar'
import { doesPathMatchRoute, getActiveSectionTitle, getRouteParam } from './Header.utils'
import MobileMenuButton from './MobileMenuButton'
import { useHeaderStyle } from './useHeaderStyle'
import { useUserMenuItems } from './useUserMenuItems'

const FIXED_HEADER_ROUTES = [
	ROUTES.HOME,
	ROUTES.ABOUT,
	ROUTES.LIBRARY,
	ROUTES.LEVEL_BOOKS,
	ROUTES.VOCABULARY,
	ROUTES.PROFILE,
	ROUTES.BOOK_PAGE,
]

const DefaultHeader = () => {
	const { isLoading, user, conversionsLeft } = useAuth()
	const navigate = useNavigate()
	const { pathname } = useLocation()
	const [searchParams] = useSearchParams()
	const isScrolled = useIsScrolledPastTop()
	const isDesktop = useIsDesktop()
	const headerStyle = useHeaderStyle()
	const menuItems = useUserMenuItems({ user, conversionsLeft })

	const bookPageId = getRouteParam(pathname, ROUTES.BOOK_PAGE)
	const { data: bookPageBook } = useBookQuery(bookPageId)

	const isFixed = FIXED_HEADER_ROUTES.some((route) => doesPathMatchRoute(pathname, route))
	const hasBackground = isFixed && (isScrolled || !isDesktop)
	const sectionTitle = getActiveSectionTitle({
		pathname,
		libraryListParam: searchParams.get('list'),
		bookPageTitle: bookPageBook?.title,
	})

	return (
		<header
			style={headerStyle}
			className={cn(
				'right-2 lg:right-4 z-30 flex justify-between items-center gap-2 sm:gap-3 px-2 sm:px-3 lg:px-6 border border-transparent rounded-3xl w-[calc(100%-1rem)] h-[60px] lg:h-[70px]',
				isFixed ? 'fixed top-2 lg:top-4' : 'absolute mt-2 lg:mt-4',
				hasBackground ? 'card card-top-mask' : 'bg-transparent',
			)}
		>
			<div className="flex items-center gap-2 sm:gap-3 min-w-0">
				<MobileMenuButton />
				<span
					aria-hidden={!hasBackground}
					className={cn(
						'font-headline font-bold text-ink text-base lg:text-lg truncate transition-opacity duration-300',
						hasBackground && sectionTitle ? 'opacity-100' : 'opacity-0',
					)}
				>
					{sectionTitle}
				</span>
			</div>
			<div className="flex flex-none justify-end items-center gap-1 sm:gap-2 lg:gap-4 h-full">
				<Button
					variant="primary"
					size={isDesktop ? 'regular' : 'small'}
					icon={<MagicIcon className="lg:size-6" />}
					onClick={() => void navigate(ROUTES.ADD_BOOK)}
					aria-label="Convert book"
					className="max-sm:px-0 max-sm:w-[38px]"
				>
					<span className="max-sm:hidden">Convert book</span>
				</Button>
				{isLoading ? (
					<Loader className="size-8" isSmallLoader />
				) : user ? (
					<>
						<NotificationsPopover />
						<Dropdown
							trigger={<UserIconButton />}
							items={menuItems}
							sideOffset={16}
							className="p-4 sm:p-6 min-w-[260px]"
						/>
					</>
				) : (
					<Link to={ROUTES.AUTH} className="px-2 font-semibold whitespace-nowrap">
						Log in
					</Link>
				)}
			</div>
		</header>
	)
}

export default DefaultHeader
